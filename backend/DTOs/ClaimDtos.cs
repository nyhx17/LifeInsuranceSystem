using System.ComponentModel.DataAnnotations;
using backend.Models;

namespace backend.DTOs;

// DTO untuk komunikasi API resource "claims", terpisah dari model database
// agar navigation property (Policy) tidak bocor ke response.

// Data yang dikirim client saat MEMBUAT claim baru (POST).
public class ClaimCreateDto
{
    [Required(ErrorMessage = "Policy wajib dipilih.")]
    public int PolicyId { get; set; }

    [Required(ErrorMessage = "Nomor klaim wajib diisi.")]
    [StringLength(50, ErrorMessage = "Nomor klaim maksimal 50 karakter.")]
    public string ClaimNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Jumlah klaim wajib diisi.")]
    [Range(0.01, 9999999999999.99, ErrorMessage = "Jumlah klaim harus lebih besar dari nol.")]
    public decimal ClaimAmount { get; set; }

    public string? Description { get; set; }

    [Required(ErrorMessage = "Status wajib diisi.")]
    [EnumDataType(typeof(ClaimStatus), ErrorMessage = "Status harus Pending, Approved, atau Rejected.")]
    public ClaimStatus Status { get; set; }

    [Required(ErrorMessage = "Tanggal klaim wajib diisi.")]
    public DateOnly ClaimDate { get; set; }
}

// Data yang dikirim client saat MENGUBAH claim (PUT).
public class ClaimUpdateDto
{
    [Required(ErrorMessage = "Policy wajib dipilih.")]
    public int PolicyId { get; set; }

    [Required(ErrorMessage = "Nomor klaim wajib diisi.")]
    [StringLength(50, ErrorMessage = "Nomor klaim maksimal 50 karakter.")]
    public string ClaimNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Jumlah klaim wajib diisi.")]
    [Range(0.01, 9999999999999.99, ErrorMessage = "Jumlah klaim harus lebih besar dari nol.")]
    public decimal ClaimAmount { get; set; }

    public string? Description { get; set; }

    [Required(ErrorMessage = "Status wajib diisi.")]
    [EnumDataType(typeof(ClaimStatus), ErrorMessage = "Status harus Pending, Approved, atau Rejected.")]
    public ClaimStatus Status { get; set; }

    [Required(ErrorMessage = "Tanggal klaim wajib diisi.")]
    public DateOnly ClaimDate { get; set; }
}

// Data yang DIKEMBALIKAN API ke client (response).
public class ClaimResponseDto
{
    public int Id { get; set; }
    public int PolicyId { get; set; }
    public string ClaimNumber { get; set; } = string.Empty;
    public decimal ClaimAmount { get; set; }
    public string? Description { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateOnly ClaimDate { get; set; }
}
