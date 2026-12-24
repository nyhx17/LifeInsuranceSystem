using backend.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Aktifkan controller (project ini sebelumnya hanya memakai minimal API).
builder.Services.AddControllers();

// CORS: izinkan frontend Next.js (http://localhost:3000) memanggil API ini.
// Tanpa ini, browser memblokir request lintas origin.
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:3000")
              .WithMethods("GET", "POST", "PUT", "DELETE")
              .AllowAnyHeader();
    });
});

// Ambil connection string dari appsettings (bukan ditulis di source code).
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

// Daftarkan ApplicationDbContext memakai provider MySQL (Pomelo).
// ServerVersion.AutoDetect akan mengenali versi MySQL dari XAMPP secara otomatis.
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString)));

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    // DIAGNOSTIK: serialisasi dokumen sebagai Swagger 2.0 (field "swagger": "2.0")
    // untuk menguji apakah masalah "valid version field" berasal dari deteksi
    // versi OpenAPI 3.0.4 oleh Swagger UI. Bisa dikembalikan setelah selesai.
    app.UseSwagger(options =>
    {
        options.SerializeAsV2 = true;
    });
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// Terapkan kebijakan CORS sebelum routing controller.
app.UseCors("AllowFrontend");

// Hubungkan route controller (mis. /api/customers) ke pipeline.
app.MapControllers();

var summaries = new[]
{
    "Freezing", "Bracing", "Chilly", "Cool", "Mild", "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
};

app.MapGet("/weatherforecast", () =>
{
    var forecast =  Enumerable.Range(1, 5).Select(index =>
        new WeatherForecast
        (
            DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            Random.Shared.Next(-20, 55),
            summaries[Random.Shared.Next(summaries.Length)]
        ))
        .ToArray();
    return forecast;
})
.WithName("GetWeatherForecast")
.WithOpenApi();

app.Run();

record WeatherForecast(DateOnly Date, int TemperatureC, string? Summary)
{
    public int TemperatureF => 32 + (int)(TemperatureC / 0.5556);
}
