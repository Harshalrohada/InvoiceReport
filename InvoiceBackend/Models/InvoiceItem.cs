using System.Text.Json.Serialization;

namespace InvoiceAPI.Models;

public class InvoiceItem
{
    public int InvoiceItemId { get; set; }

    public int InvoiceId { get; set; }

    public string Description { get; set; } = "";

    public string Details { get; set; } = "";

    public decimal Quantity { get; set; }

    public decimal Price { get; set; }

    public decimal Amount { get; set; }

    [JsonIgnore]
    public Invoice? Invoice { get; set; }
}