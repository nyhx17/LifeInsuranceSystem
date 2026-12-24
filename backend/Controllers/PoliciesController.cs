using backend.Data;
using backend.DTOs;
using backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

// Controller yang menangani semua endpoint untuk resource "policies".
// Route dasar: /api/Policies
[ApiController]
[Route("api/[controller]")]
public class PoliciesController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    // DbContext di-inject oleh ASP.NET Core (dependency injection).
    public PoliciesController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET /api/Policies
    // Mengambil seluruh data policy.
    [HttpGet]
    public async Task<ActionResult<IEnumerable<PolicyResponseDto>>> GetPolicies()
    {
        // AsNoTracking: query hanya untuk dibaca, lebih hemat dan cepat.
        var policies = await _context.Policies
            .AsNoTracking()
            .Select(p => new PolicyResponseDto
            {
                Id = p.Id,
                CustomerId = p.CustomerId,
                PolicyNumber = p.PolicyNumber,
                PolicyType = p.PolicyType,
                Premium = p.Premium,
                Status = p.Status.ToString(),
                StartDate = p.StartDate,
                EndDate = p.EndDate
            })
            .ToListAsync();

        return Ok(policies); // 200 OK
    }

    // GET /api/Policies/{id}
    // Mengambil satu policy berdasarkan id.
    [HttpGet("{id:int}")]
    public async Task<ActionResult<PolicyResponseDto>> GetPolicy(int id)
    {
        var policy = await _context.Policies
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == id);

        if (policy is null)
        {
            return NotFound(new { message = $"Policy dengan id {id} tidak ditemukan." }); // 404
        }

        return Ok(MapToResponse(policy)); // 200 OK
    }

    // POST /api/Policies
    // Membuat policy baru.
    [HttpPost]
    public async Task<ActionResult<PolicyResponseDto>> CreatePolicy(PolicyCreateDto dto)
    {
        // Tanggal berakhir harus setelah tanggal mulai.
        if (dto.EndDate <= dto.StartDate)
        {
            ModelState.AddModelError(nameof(dto.EndDate), "Tanggal berakhir harus setelah tanggal mulai.");
            return ValidationProblem(ModelState); // 400
        }

        // Policy harus terhubung ke customer yang sudah ada.
        var customerExists = await _context.Customers.AnyAsync(c => c.Id == dto.CustomerId);
        if (!customerExists)
        {
            return NotFound(new { message = $"Customer dengan id {dto.CustomerId} tidak ditemukan." }); // 404
        }

        // Nomor polis harus unik.
        var numberExists = await _context.Policies.AnyAsync(p => p.PolicyNumber == dto.PolicyNumber);
        if (numberExists)
        {
            return Conflict(new { message = $"Nomor polis '{dto.PolicyNumber}' sudah terdaftar." }); // 409
        }

        var policy = new Policy
        {
            CustomerId = dto.CustomerId,
            PolicyNumber = dto.PolicyNumber,
            PolicyType = dto.PolicyType,
            Premium = dto.Premium,
            Status = dto.Status,
            StartDate = dto.StartDate,
            EndDate = dto.EndDate
        };

        _context.Policies.Add(policy);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Pengaman tambahan jika constraint database gagal (mis. nomor polis
            // unik terkena race condition), tanpa membocorkan detail internal.
            return Conflict(new { message = "Gagal menyimpan data. Pastikan nomor polis belum terdaftar." });
        }

        // 201 Created + header Location ke resource yang baru dibuat.
        return CreatedAtAction(
            nameof(GetPolicy),
            new { id = policy.Id },
            MapToResponse(policy));
    }

    // PUT /api/Policies/{id}
    // Mengubah data policy yang sudah ada.
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdatePolicy(int id, PolicyUpdateDto dto)
    {
        if (dto.EndDate <= dto.StartDate)
        {
            ModelState.AddModelError(nameof(dto.EndDate), "Tanggal berakhir harus setelah tanggal mulai.");
            return ValidationProblem(ModelState); // 400
        }

        var policy = await _context.Policies.FirstOrDefaultAsync(p => p.Id == id);
        if (policy is null)
        {
            return NotFound(new { message = $"Policy dengan id {id} tidak ditemukan." }); // 404
        }

        // Customer tujuan harus ada.
        var customerExists = await _context.Customers.AnyAsync(c => c.Id == dto.CustomerId);
        if (!customerExists)
        {
            return NotFound(new { message = $"Customer dengan id {dto.CustomerId} tidak ditemukan." }); // 404
        }

        // Nomor polis unik, kecuali milik policy ini sendiri.
        var numberUsedByOther = await _context.Policies
            .AnyAsync(p => p.PolicyNumber == dto.PolicyNumber && p.Id != id);
        if (numberUsedByOther)
        {
            return Conflict(new { message = $"Nomor polis '{dto.PolicyNumber}' sudah digunakan policy lain." }); // 409
        }

        policy.CustomerId = dto.CustomerId;
        policy.PolicyNumber = dto.PolicyNumber;
        policy.PolicyType = dto.PolicyType;
        policy.Premium = dto.Premium;
        policy.Status = dto.Status;
        policy.StartDate = dto.StartDate;
        policy.EndDate = dto.EndDate;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "Gagal memperbarui data. Pastikan nomor polis belum digunakan." });
        }

        return NoContent(); // 204 No Content
    }

    // DELETE /api/Policies/{id}
    // Menghapus policy berdasarkan id.
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeletePolicy(int id)
    {
        var policy = await _context.Policies.FirstOrDefaultAsync(p => p.Id == id);
        if (policy is null)
        {
            return NotFound(new { message = $"Policy dengan id {id} tidak ditemukan." }); // 404
        }

        _context.Policies.Remove(policy);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Karena relasi memakai Restrict, policy yang masih punya claim
            // tidak bisa dihapus. Beri pesan jelas tanpa detail internal.
            return Conflict(new { message = "Policy tidak dapat dihapus karena masih memiliki data klaim terkait." }); // 409
        }

        return NoContent(); // 204 No Content
    }

    // Helper: ubah entity Policy menjadi DTO response.
    private static PolicyResponseDto MapToResponse(Policy p) => new()
    {
        Id = p.Id,
        CustomerId = p.CustomerId,
        PolicyNumber = p.PolicyNumber,
        PolicyType = p.PolicyType,
        Premium = p.Premium,
        Status = p.Status.ToString(),
        StartDate = p.StartDate,
        EndDate = p.EndDate
    };
}
