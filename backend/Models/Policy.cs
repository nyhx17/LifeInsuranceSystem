using System.ComponentModel.DataAnnotations;

namespace backend.Models;

// Nilai status polis yang diizinkan (sesuai ENUM di kolom "status").
public enum PolicyStatus
{
    Active,
    Inactive,
    Expired
}

// Mewakili satu baris data di tabel "policies".
// Satu policy dimiliki oleh satu customer, dan bisa memiliki banyak claim.
public class Policy
{
    public int Id { get; set; }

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

    // Customer pemilik polis ini (navigation property).
    public Customer? Customer { get; set; }

    // Daftar claim yang diajukan atas polis ini (navigation property).
    public ICollection<Claim> Claims { get; set; } = new List<Claim>();
}
