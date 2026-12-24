using System.ComponentModel.DataAnnotations;

namespace backend.Models;

// Nilai status klaim yang diizinkan (sesuai ENUM di kolom "status").
public enum ClaimStatus
{
    Pending,
    Approved,
    Rejected
}

// Mewakili satu baris data di tabel "claims".
// Satu claim terhubung ke satu policy.
public class Claim
{
    public int Id { get; set; }

    [Required(ErrorMessage = "Policy wajib dipilih.")]
    public int PolicyId { get; set; }

    [Required(ErrorMessage = "Nomor klaim wajib diisi.")]
    [StringLength(50, ErrorMessage = "Nomor klaim maksimal 50 karakter.")]
    public string ClaimNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Jumlah klaim wajib diisi.")]
    [Range(0, 9999999999999.99, ErrorMessage = "Jumlah klaim harus bernilai positif.")]
    public decimal ClaimAmount { get; set; }

    public string? Description { get; set; }

    [Required(ErrorMessage = "Status wajib diisi.")]
    [EnumDataType(typeof(ClaimStatus), ErrorMessage = "Status harus Pending, Approved, atau Rejected.")]
    public ClaimStatus Status { get; set; }

    [Required(ErrorMessage = "Tanggal klaim wajib diisi.")]
    public DateOnly ClaimDate { get; set; }

    // Policy yang diklaim (navigation property).
    public Policy? Policy { get; set; }
}
