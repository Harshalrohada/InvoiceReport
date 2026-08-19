using InvoiceAPI.Models;

namespace InvoiceAPI.Repositories;

public interface IInvoiceRepository
{
    Task<List<Invoice>> GetAllAsync();

    Task<Invoice?> GetByIdAsync(int id);

    Task<Invoice> CreateAsync(Invoice invoice);

    Task<bool> DeleteAsync(int id);
}