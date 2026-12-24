using System.ComponentModel.DataAnnotations;

namespace backend.Models;

// Mewakili satu baris data di tabel "customers".
// Satu customer bisa memiliki banyak policy (relasi one-to-many).
public class Customer
{
    public int Id { get; set; }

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

    // Diisi otomatis oleh database (DEFAULT CURRENT_TIMESTAMP).
    public DateTime CreatedAt { get; set; }

    // Daftar policy milik customer ini (navigation property).
    public ICollection<Policy> Policies { get; set; } = new List<Policy>();
}
