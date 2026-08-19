namespace InvoiceAPI.DTOs;

public class CreateInvoiceItemDto
{
    public string Description { get; set; } = "";

    public string Details { get; set; } = "";

    public decimal Quantity { get; set; }

    public decimal Price { get; set; }
}