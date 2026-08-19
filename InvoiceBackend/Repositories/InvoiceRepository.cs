using InvoiceAPI.Data;
using InvoiceAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace InvoiceAPI.Repositories;

public class InvoiceRepository : IInvoiceRepository
{
    private readonly InvoiceDbContext _context;

    public InvoiceRepository(
        InvoiceDbContext context)
    {
        _context = context;
    }

    public async Task<List<Invoice>> GetAllAsync()
    {
        return await _context.Invoices
            .Include(x => x.Items)
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Invoice?> GetByIdAsync(int id)
    {
        return await _context.Invoices
            .Include(x => x.Items)
            .AsNoTracking()
            .FirstOrDefaultAsync(x =>
                x.InvoiceId == id);
    }

    public async Task<Invoice> CreateAsync(
        Invoice invoice)
    {
        _context.Invoices.Add(invoice);

        await _context.SaveChangesAsync();

        return invoice;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var invoice = await _context.Invoices
            .FirstOrDefaultAsync(x =>
                x.InvoiceId == id);

        if (invoice == null)
        {
            return false;
        }

        _context.Invoices.Remove(invoice);

        await _context.SaveChangesAsync();

        return true;
    }
}