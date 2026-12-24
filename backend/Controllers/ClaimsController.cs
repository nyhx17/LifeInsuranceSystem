using backend.Data;
using backend.DTOs;
using backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

// Controller yang menangani semua endpoint untuk resource "claims".
// Route dasar: /api/Claims
[ApiController]
[Route("api/[controller]")]
public class ClaimsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    // DbContext di-inject oleh ASP.NET Core (dependency injection).
    public ClaimsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET /api/Claims
    // Mengambil seluruh data claim.
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ClaimResponseDto>>> GetClaims()
    {
        // AsNoTracking: query hanya untuk dibaca, lebih hemat dan cepat.
        var claims = await _context.Claims
            .AsNoTracking()
            .Select(c => new ClaimResponseDto
            {
                Id = c.Id,
                PolicyId = c.PolicyId,
                ClaimNumber = c.ClaimNumber,
                ClaimAmount = c.ClaimAmount,
                Description = c.Description,
                Status = c.Status.ToString(),
                ClaimDate = c.ClaimDate
            })
            .ToListAsync();

        return Ok(claims); // 200 OK
    }

    // GET /api/Claims/{id}
    // Mengambil satu claim berdasarkan id.
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ClaimResponseDto>> GetClaim(int id)
    {
        var claim = await _context.Claims
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);

        if (claim is null)
        {
            return NotFound(new { message = $"Claim dengan id {id} tidak ditemukan." }); // 404
        }

        return Ok(MapToResponse(claim)); // 200 OK
    }

    // POST /api/Claims
    // Membuat claim baru.
    [HttpPost]
    public async Task<ActionResult<ClaimResponseDto>> CreateClaim(ClaimCreateDto dto)
    {
        // Claim harus terhubung ke policy yang sudah ada.
        var policyExists = await _context.Policies.AnyAsync(p => p.Id == dto.PolicyId);
        if (!policyExists)
        {
            return NotFound(new { message = $"Policy dengan id {dto.PolicyId} tidak ditemukan." }); // 404
        }

        // Nomor klaim harus unik.
        var numberExists = await _context.Claims.AnyAsync(c => c.ClaimNumber == dto.ClaimNumber);
        if (numberExists)
        {
            return Conflict(new { message = $"Nomor klaim '{dto.ClaimNumber}' sudah terdaftar." }); // 409
        }

        var claim = new Claim
        {
            PolicyId = dto.PolicyId,
            ClaimNumber = dto.ClaimNumber,
            ClaimAmount = dto.ClaimAmount,
            Description = dto.Description,
            Status = dto.Status,
            ClaimDate = dto.ClaimDate
        };

        _context.Claims.Add(claim);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Pengaman tambahan jika constraint database gagal (mis. nomor klaim
            // unik terkena race condition), tanpa membocorkan detail internal.
            return Conflict(new { message = "Gagal menyimpan data. Pastikan nomor klaim belum terdaftar." });
        }

        // 201 Created + header Location ke resource yang baru dibuat.
        return CreatedAtAction(
            nameof(GetClaim),
            new { id = claim.Id },
            MapToResponse(claim));
    }

    // PUT /api/Claims/{id}
    // Mengubah data claim yang sudah ada.
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateClaim(int id, ClaimUpdateDto dto)
    {
        var claim = await _context.Claims.FirstOrDefaultAsync(c => c.Id == id);
        if (claim is null)
        {
            return NotFound(new { message = $"Claim dengan id {id} tidak ditemukan." }); // 404
        }

        // Policy tujuan harus ada.
        var policyExists = await _context.Policies.AnyAsync(p => p.Id == dto.PolicyId);
        if (!policyExists)
        {
            return NotFound(new { message = $"Policy dengan id {dto.PolicyId} tidak ditemukan." }); // 404
        }

        // Nomor klaim unik, kecuali milik claim ini sendiri.
        var numberUsedByOther = await _context.Claims
            .AnyAsync(c => c.ClaimNumber == dto.ClaimNumber && c.Id != id);
        if (numberUsedByOther)
        {
            return Conflict(new { message = $"Nomor klaim '{dto.ClaimNumber}' sudah digunakan claim lain." }); // 409
        }

        claim.PolicyId = dto.PolicyId;
        claim.ClaimNumber = dto.ClaimNumber;
        claim.ClaimAmount = dto.ClaimAmount;
        claim.Description = dto.Description;
        claim.Status = dto.Status;
        claim.ClaimDate = dto.ClaimDate;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "Gagal memperbarui data. Pastikan nomor klaim belum digunakan." });
        }

        return NoContent(); // 204 No Content
    }

    // DELETE /api/Claims/{id}
    // Menghapus claim berdasarkan id.
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteClaim(int id)
    {
        var claim = await _context.Claims.FirstOrDefaultAsync(c => c.Id == id);
        if (claim is null)
        {
            return NotFound(new { message = $"Claim dengan id {id} tidak ditemukan." }); // 404
        }

        _context.Claims.Remove(claim);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Pengaman jika penghapusan gagal karena constraint database,
            // tanpa membocorkan detail internal.
            return Conflict(new { message = "Claim tidak dapat dihapus." }); // 409
        }

        return NoContent(); // 204 No Content
    }

    // Helper: ubah entity Claim menjadi DTO response.
    private static ClaimResponseDto MapToResponse(Claim c) => new()
    {
        Id = c.Id,
        PolicyId = c.PolicyId,
        ClaimNumber = c.ClaimNumber,
        ClaimAmount = c.ClaimAmount,
        Description = c.Description,
        Status = c.Status.ToString(),
        ClaimDate = c.ClaimDate
    };
}
