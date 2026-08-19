using InvoiceAPI.Models;
using InvoiceAPI.Repositories;
using InvoiceAPI.DTOs;

namespace InvoiceAPI.Services;

public class InvoiceService : IInvoiceService
{
    private readonly IInvoiceRepository _repository;

    public InvoiceService(
        IInvoiceRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<Invoice>> GetInvoicesAsync()
    {
        return await _repository.GetAllAsync();
    }

    public async Task<Invoice?> GetInvoiceAsync(int id)
    {
        return await _repository.GetByIdAsync(id);
    }

    public async Task<Invoice> CreateInvoiceAsync(
    CreateInvoiceDto dto)
{
    // Get all existing invoice numbers
    var existingInvoices =
        await _repository.GetAllAsync();

    // Find the highest numeric invoice number
    int nextNumber = 1;

    foreach (var existingInvoice in existingInvoices)
    {
        if (int.TryParse(
            existingInvoice.InvoiceNumber,
            out int number))
        {
            if (number >= nextNumber)
            {
                nextNumber = number + 1;
            }
        }
    }

    // Generate invoice number
    string invoiceNumber =
        nextNumber.ToString("D4");


    // Create invoice
    var invoice = new Invoice
{
    InvoiceNumber = dto.InvoiceNumber,

    InvoiceDate = dto.InvoiceDate,

    CustomerName = dto.CustomerName,

    CustomerAddress = dto.CustomerAddress,

    CustomerTaluka = dto.CustomerTaluka,

    CustomerDistrict = dto.CustomerDistrict,

    ShipTo = dto.ShipTo,

    OrderReference = dto.OrderReference,

    GSTIN = dto.GSTIN,

    PAN = dto.PAN,

    SGSTRate = dto.SGSTRate,

    CGSTRate = dto.CGSTRate,

    PaymentCity = dto.PaymentCity,

    CreatedAt = DateTime.Now
};


    // Add items
    foreach (var itemDto in dto.Items)
    {
        var quantity = itemDto.Quantity;

        var price = itemDto.Price;

        var amount =
            quantity * price;

        invoice.Items.Add(
            new InvoiceItem
            {
                Description =
                    itemDto.Description,

                Details =
                    itemDto.Details,

                Quantity =
                    quantity,

                Price =
                    price,

                Amount =
                    amount
            }
        );
    }


    // Calculate totals
    invoice.BasicAmount =
        invoice.Items.Sum(x => x.Amount);

    invoice.SGSTAmount =
        invoice.BasicAmount *
        invoice.SGSTRate / 100;

    invoice.CGSTAmount =
        invoice.BasicAmount *
        invoice.CGSTRate / 100;

    invoice.NetPay =
        invoice.BasicAmount +
        invoice.SGSTAmount +
        invoice.CGSTAmount;


    // Save
    return await _repository
        .CreateAsync(invoice);
}
public async Task<bool> DeleteInvoiceAsync(int id)
{
    return await _repository.DeleteAsync(id);
}
}
