using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

// DTO = Data Transfer Object.
// Objek khusus untuk komunikasi lewat API, terpisah dari model database.
// Tujuannya: mengatur data apa yang boleh masuk/keluar, tanpa membocorkan
// navigation property EF Core (Policies) ke response.

// Data yang dikirim client saat MEMBUAT customer baru (POST).
public class CustomerCreateDto
{
    [Required(ErrorMessage = "Nama lengkap wajib diisi.")]
    [StringLength(100, ErrorMessage = "Nama lengkap maksimal 100 karakter.")]
    public string FullName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email wajib diisi.")]
    [EmailAddress(ErrorMessage = "Format email tidak valid.")]
    [StringLength(100, ErrorMessage = "Email maksimal 100 karakter.")]
    public string Email { get; set; } = string.Empty;

    [Phone(ErrorMessage = "Format nomor telepon tidak valid.")]
    [StringLength(20, ErrorMessage = "Nomor telepon maksimal 20 karakter.")]
    public string? Phone { get; set; }

    public string? Address { get; set; }
}

// Data yang dikirim client saat MENGUBAH customer (PUT).
public class CustomerUpdateDto
{
    [Required(ErrorMessage = "Nama lengkap wajib diisi.")]
    [StringLength(100, ErrorMessage = "Nama lengkap maksimal 100 karakter.")]
    public string FullName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email wajib diisi.")]
    [EmailAddress(ErrorMessage = "Format email tidak valid.")]
    [StringLength(100, ErrorMessage = "Email maksimal 100 karakter.")]
    public string Email { get; set; } = string.Empty;

    [Phone(ErrorMessage = "Format nomor telepon tidak valid.")]
    [StringLength(20, ErrorMessage = "Nomor telepon maksimal 20 karakter.")]
    public string? Phone { get; set; }

    public string? Address { get; set; }
}

// Data yang DIKEMBALIKAN API ke client (response).
public class CustomerResponseDto
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Address { get; set; }
    public DateTime CreatedAt { get; set; }
}
