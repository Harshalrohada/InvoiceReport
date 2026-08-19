using InvoiceAPI.Models;
using InvoiceAPI.DTOs;

namespace InvoiceAPI.Services;

public interface IInvoiceService
{
    Task<List<Invoice>> GetInvoicesAsync();

    Task<Invoice?> GetInvoiceAsync(int id);

    Task<Invoice> CreateInvoiceAsync(
        CreateInvoiceDto dto);

    Task<bool> DeleteInvoiceAsync(int id);
}