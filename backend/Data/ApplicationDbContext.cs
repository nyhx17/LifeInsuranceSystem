using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

// Jembatan antara kode C# dan database MySQL.
// Setiap DbSet mewakili satu tabel di database.
public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Policy> Policies => Set<Policy>();
    public DbSet<Claim> Claims => Set<Claim>();

    // Di sini kita memetakan model C# (PascalCase) ke nama tabel/kolom
    // di database (snake_case), supaya struktur database TIDAK perlu diubah.
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // ---------- Tabel customers ----------
        modelBuilder.Entity<Customer>(entity =>
        {
            entity.ToTable("customers");
            entity.HasKey(c => c.Id);

            entity.Property(c => c.Id).HasColumnName("id");
            entity.Property(c => c.FullName).HasColumnName("full_name");
            entity.Property(c => c.Email).HasColumnName("email");
            entity.Property(c => c.Phone).HasColumnName("phone");
            entity.Property(c => c.Address).HasColumnName("address");

            // created_at diisi otomatis oleh MySQL, jadi EF tidak perlu mengirim nilai.
            entity.Property(c => c.CreatedAt)
                .HasColumnName("created_at")
                .ValueGeneratedOnAdd();

            // email harus unik.
            entity.HasIndex(c => c.Email).IsUnique();
        });

        // ---------- Tabel policies ----------
        modelBuilder.Entity<Policy>(entity =>
        {
            entity.ToTable("policies");
            entity.HasKey(p => p.Id);

            entity.Property(p => p.Id).HasColumnName("id");
            entity.Property(p => p.CustomerId).HasColumnName("customer_id");
            entity.Property(p => p.PolicyNumber).HasColumnName("policy_number");
            entity.Property(p => p.PolicyType).HasColumnName("policy_type");
            entity.Property(p => p.Premium).HasColumnName("premium").HasColumnType("decimal(15,2)");
            entity.Property(p => p.StartDate).HasColumnName("start_date");
            entity.Property(p => p.EndDate).HasColumnName("end_date");

            // Simpan enum sebagai teks ("Active", dst) agar cocok dengan ENUM MySQL.
            entity.Property(p => p.Status)
                .HasColumnName("status")
                .HasConversion<string>();

            entity.HasIndex(p => p.PolicyNumber).IsUnique();

            // Relasi: satu Customer punya banyak Policy.
            // Restrict: customer tidak bisa dihapus selama masih punya policy,
            // sehingga data policy tidak ikut terhapus otomatis.
            entity.HasOne(p => p.Customer)
                .WithMany(c => c.Policies)
                .HasForeignKey(p => p.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // ---------- Tabel claims ----------
        modelBuilder.Entity<Claim>(entity =>
        {
            entity.ToTable("claims");
            entity.HasKey(c => c.Id);

            entity.Property(c => c.Id).HasColumnName("id");
            entity.Property(c => c.PolicyId).HasColumnName("policy_id");
            entity.Property(c => c.ClaimNumber).HasColumnName("claim_number");
            entity.Property(c => c.ClaimAmount).HasColumnName("claim_amount").HasColumnType("decimal(15,2)");
            entity.Property(c => c.Description).HasColumnName("description");
            entity.Property(c => c.ClaimDate).HasColumnName("claim_date");

            entity.Property(c => c.Status)
                .HasColumnName("status")
                .HasConversion<string>();

            entity.HasIndex(c => c.ClaimNumber).IsUnique();

            // Relasi: satu Policy punya banyak Claim.
            // Restrict: policy tidak bisa dihapus selama masih punya claim,
            // sehingga data claim tidak ikut terhapus otomatis.
            entity.HasOne(c => c.Policy)
                .WithMany(p => p.Claims)
                .HasForeignKey(c => c.PolicyId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
