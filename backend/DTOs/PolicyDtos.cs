using System.ComponentModel.DataAnnotations;
using backend.Models;

namespace backend.DTOs;

// DTO untuk komunikasi API resource "policies", terpisah dari model database
// agar navigation property (Customer, Claims) tidak bocor ke response.

// Data yang dikirim client saat MEMBUAT policy baru (POST).
public class PolicyCreateDto
{
    [Required(ErrorMessage = "Customer wajib dipilih.")]
    public int CustomerId { get; set; }

    [Required(ErrorMessage = "Nomor polis wajib diisi.")]
    [StringLength(50, ErrorMessage = "Nomor polis maksimal 50 karakter.")]
    public string PolicyNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Jenis polis wajib diisi.")]
    [StringLength(100, ErrorMessage = "Jenis polis maksimal 100 karakter.")]
    public string PolicyType { get; set; } = string.Empty;

    [Required(ErrorMessage = "Premi wajib diisi.")]
    [Range(0, 9999999999999.99, ErrorMessage = "Premi harus bernilai positif.")]
    public decimal Premium { get; set; }

    [Required(ErrorMessage = "Status wajib diisi.")]
    [EnumDataType(typeof(PolicyStatus), ErrorMessage = "Status harus Active, Inactive, atau Expired.")]
    public PolicyStatus Status { get; set; }

    [Required(ErrorMessage = "Tanggal mulai wajib diisi.")]
    public DateOnly StartDate { get; set; }

    [Required(ErrorMessage = "Tanggal berakhir wajib diisi.")]
    public DateOnly EndDate { get; set; }
}

// Data yang dikirim client saat MENGUBAH policy (PUT).
public class PolicyUpdateDto
{
    [Required(ErrorMessage = "Customer wajib dipilih.")]
    public int CustomerId { get; set; }

    [Required(ErrorMessage = "Nomor polis wajib diisi.")]
    [StringLength(50, ErrorMessage = "Nomor polis maksimal 50 karakter.")]
    public string PolicyNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Jenis polis wajib diisi.")]
    [StringLength(100, ErrorMessage = "Jenis polis maksimal 100 karakter.")]
    public string PolicyType { get; set; } = string.Empty;

    [Required(ErrorMessage = "Premi wajib diisi.")]
    [Range(0, 9999999999999.99, ErrorMessage = "Premi harus bernilai positif.")]
    public decimal Premium { get; set; }

    [Required(ErrorMessage = "Status wajib diisi.")]
    [EnumDataType(typeof(PolicyStatus), ErrorMessage = "Status harus Active, Inactive, atau Expired.")]
    public PolicyStatus Status { get; set; }

    [Required(ErrorMessage = "Tanggal mulai wajib diisi.")]
    public DateOnly StartDate { get; set; }

    [Required(ErrorMessage = "Tanggal berakhir wajib diisi.")]
    public DateOnly EndDate { get; set; }
}

// Data yang DIKEMBALIKAN API ke client (response).
public class PolicyResponseDto
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public string PolicyNumber { get; set; } = string.Empty;
    public string PolicyType { get; set; } = string.Empty;
    public decimal Premium { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
}
