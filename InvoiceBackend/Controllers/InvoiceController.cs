using InvoiceAPI.Services;
using Microsoft.AspNetCore.Mvc;
using InvoiceAPI.DTOs;

namespace InvoiceAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InvoiceController : ControllerBase
{
    private readonly IInvoiceService _service;

    public InvoiceController(
        IInvoiceService service)
    {
        _service = service;
    }

    // GET: api/Invoice

    [HttpGet]
    public async Task<IActionResult> GetInvoices()
    {
        var invoices =
            await _service.GetInvoicesAsync();

        return Ok(invoices);
    }


    // GET: api/Invoice/1

    [HttpGet("{id}")]
    public async Task<IActionResult> GetInvoice(
        int id)
    {
        var invoice =
            await _service.GetInvoiceAsync(id);

        if (invoice == null)
        {
            return NotFound();
        }

        return Ok(invoice);
    }


    // POST: api/Invoice

    [HttpPost]
    public async Task<IActionResult> CreateInvoice(
        [FromBody] CreateInvoiceDto dto)
    {
        var created =
            await _service
                .CreateInvoiceAsync(dto);

        return CreatedAtAction(
            nameof(GetInvoice),
            new
            {
                id = created.InvoiceId
            },
            created
        );
    }
    // DELETE: api/Invoice/1

[HttpDelete("{id}")]
public async Task<IActionResult> DeleteInvoice(int id)
{
    var deleted =
        await _service.DeleteInvoiceAsync(id);

    if (!deleted)
    {
        return NotFound(new
        {
            message = "Invoice not found"
        });
    }

    return Ok(new
    {
        message = "Invoice deleted successfully"
    });
}
[HttpGet("next-number")]
public async Task<IActionResult> GetNextInvoiceNumber()
{
    var invoices =
        await _service.GetInvoicesAsync();

    int nextNumber = 1;

    foreach (var invoice in invoices)
    {
        if (int.TryParse(
            invoice.InvoiceNumber,
            out int number))
        {
            if (number >= nextNumber)
            {
                nextNumber = number + 1;
            }
        }
    }

   return Ok(new
{
    invoiceNumber = nextNumber.ToString("D4")
});
}
}