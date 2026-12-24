using backend.Data;
using backend.DTOs;
using backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

// Controller yang menangani semua endpoint untuk resource "customers".
// Route dasar: /api/customers
[ApiController]
[Route("api/[controller]")]
public class CustomersController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    // DbContext di-inject oleh ASP.NET Core (dependency injection).
    public CustomersController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET /api/customers
    // Mengambil seluruh data customer.
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CustomerResponseDto>>> GetCustomers()
    {
        // AsNoTracking: query hanya untuk dibaca, jadi EF tidak perlu melacak
        // perubahan. Lebih hemat memori dan lebih cepat.
        var customers = await _context.Customers
            .AsNoTracking()
            .Select(c => new CustomerResponseDto
            {
                Id = c.Id,
                FullName = c.FullName,
                Email = c.Email,
                Phone = c.Phone,
                Address = c.Address,
                CreatedAt = c.CreatedAt
            })
            .ToListAsync();

        return Ok(customers); // 200 OK
    }

    // GET /api/customers/{id}
    // Mengambil satu customer berdasarkan id.
    [HttpGet("{id:int}")]
    public async Task<ActionResult<CustomerResponseDto>> GetCustomer(int id)
    {
        var customer = await _context.Customers
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id);

        if (customer is null)
        {
            return NotFound(new { message = $"Customer dengan id {id} tidak ditemukan." }); // 404
        }

        return Ok(MapToResponse(customer)); // 200 OK
    }

    // POST /api/customers
    // Membuat customer baru.
    [HttpPost]
    public async Task<ActionResult<CustomerResponseDto>> CreateCustomer(CustomerCreateDto dto)
    {
        // Cek email unik sebelum menyimpan (memberi pesan error yang jelas).
        var emailExists = await _context.Customers
            .AnyAsync(c => c.Email == dto.Email);

        if (emailExists)
        {
            return Conflict(new { message = $"Email '{dto.Email}' sudah terdaftar." }); // 409
        }

        var customer = new Customer
        {
            FullName = dto.FullName,
            Email = dto.Email,
            Phone = dto.Phone,
            Address = dto.Address
        };

        _context.Customers.Add(customer);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Pengaman tambahan: jika ada constraint database yang gagal
            // (mis. email unik terkena race condition), kembalikan 409
            // tanpa membocorkan detail internal database.
            return Conflict(new { message = "Gagal menyimpan data. Pastikan email belum terdaftar." });
        }

        // 201 Created + header Location ke resource yang baru dibuat.
        return CreatedAtAction(
            nameof(GetCustomer),
            new { id = customer.Id },
            MapToResponse(customer));
    }

    // PUT /api/customers/{id}
    // Mengubah data customer yang sudah ada.
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateCustomer(int id, CustomerUpdateDto dto)
    {
        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Id == id);

        if (customer is null)
        {
            return NotFound(new { message = $"Customer dengan id {id} tidak ditemukan." }); // 404
        }

        // Cek email unik, kecuali jika email itu milik customer ini sendiri.
        var emailUsedByOther = await _context.Customers
            .AnyAsync(c => c.Email == dto.Email && c.Id != id);

        if (emailUsedByOther)
        {
            return Conflict(new { message = $"Email '{dto.Email}' sudah digunakan customer lain." }); // 409
        }

        customer.FullName = dto.FullName;
        customer.Email = dto.Email;
        customer.Phone = dto.Phone;
        customer.Address = dto.Address;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "Gagal memperbarui data. Pastikan email belum digunakan." });
        }

        return NoContent(); // 204 No Content
    }

    // DELETE /api/customers/{id}
    // Menghapus customer berdasarkan id.
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteCustomer(int id)
    {
        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Id == id);

        if (customer is null)
        {
            return NotFound(new { message = $"Customer dengan id {id} tidak ditemukan." }); // 404
        }

        _context.Customers.Remove(customer);

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            // Karena relasi memakai Restrict, customer yang masih punya policy
            // tidak bisa dihapus. Beri pesan jelas tanpa detail internal.
            return Conflict(new { message = "Customer tidak dapat dihapus karena masih memiliki data polis terkait." }); // 409
        }

        return NoContent(); // 204 No Content
    }

    // Helper: ubah entity Customer menjadi DTO response.
    private static CustomerResponseDto MapToResponse(Customer c) => new()
    {
        Id = c.Id,
        FullName = c.FullName,
        Email = c.Email,
        Phone = c.Phone,
        Address = c.Address,
        CreatedAt = c.CreatedAt
    };
}
