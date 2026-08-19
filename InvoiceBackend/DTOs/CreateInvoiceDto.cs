namespace InvoiceAPI.DTOs;

public class CreateInvoiceDto
{
    public string InvoiceNumber { get; set; } = "";

    public DateTime InvoiceDate { get; set; }

    public string CustomerName { get; set; } = "";

    public string CustomerAddress { get; set; } = "";

    public string CustomerTaluka { get; set; } = "";

    public string CustomerDistrict { get; set; } = "";

    public string ShipTo { get; set; } = "";

    public string OrderReference { get; set; } = "";

    public string GSTIN { get; set; } = "";

    public string PAN { get; set; } = "";

    public decimal SGSTRate { get; set; }

    public decimal CGSTRate { get; set; }

    public string PaymentCity { get; set; } = "Nashik";

    public List<CreateInvoiceItemDto> Items { get; set; } = new();
}