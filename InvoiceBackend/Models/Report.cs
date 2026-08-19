namespace InvoiceAPI.Models
{
    public class Report
    {
        public int ReportId { get; set; }

        public string QuotationNumber { get; set; } = "";

        public DateTime QuotationDate { get; set; }

        public string QuotationValidity { get; set; } = "30 दिवस";

        public string CustomerName { get; set; } = "";

        public string? CustomerAddress { get; set; }

        public decimal BaseAmount { get; set; }

        public string GstMode { get; set; } = "excluded";

        public decimal GstRate { get; set; } = 18;

        public decimal GstAmount { get; set; }

        public decimal FinalAmount { get; set; }

        public string? TipText { get; set; }

        public decimal AmcAmount { get; set; } = 8000;

        public DateTime CreatedAt { get; set; }

        public DateTime? UpdatedAt { get; set; }
    }
}