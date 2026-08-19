using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using InvoiceAPI.Models;
using InvoiceAPI.Data;

namespace InvoiceAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReportController : ControllerBase
    {
        private readonly InvoiceDbContext _context;

        public ReportController(InvoiceDbContext context)
        {
            _context = context;
        }

        // GET: api/Report
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Report>>> GetReports()
        {
            return await _context.Reports
                .OrderByDescending(x => x.ReportId)
                .ToListAsync();
        }

        // GET: api/Report/1
        [HttpGet("{id}")]
        public async Task<ActionResult<Report>> GetReport(int id)
        {
            var report = await _context.Reports
                .FirstOrDefaultAsync(x => x.ReportId == id);

            if (report == null)
            {
                return NotFound(new
                {
                    message = "Report not found"
                });
            }

            return Ok(report);
        }

        // POST: api/Report
        [HttpPost]
        public async Task<ActionResult<Report>> CreateReport(
            Report report)
        {
            report.CreatedAt = DateTime.Now;
            report.UpdatedAt = null;

            _context.Reports.Add(report);

            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetReport),
                new { id = report.ReportId },
                report
            );
        }

        // PUT: api/Report/1
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateReport(
            int id,
            Report report)
        {
            if (id != report.ReportId)
            {
                return BadRequest();
            }

            var existingReport = await _context.Reports
                .FirstOrDefaultAsync(x => x.ReportId == id);

            if (existingReport == null)
            {
                return NotFound();
            }

            existingReport.QuotationNumber =
                report.QuotationNumber;

            existingReport.QuotationDate =
                report.QuotationDate;

            existingReport.QuotationValidity =
                report.QuotationValidity;

            existingReport.CustomerName =
                report.CustomerName;

            existingReport.CustomerAddress =
                report.CustomerAddress;

            existingReport.BaseAmount =
                report.BaseAmount;

            existingReport.GstMode =
                report.GstMode;

            existingReport.GstRate =
                report.GstRate;

            existingReport.GstAmount =
                report.GstAmount;

            existingReport.FinalAmount =
                report.FinalAmount;

            existingReport.TipText =
                report.TipText;

            existingReport.AmcAmount =
                report.AmcAmount;

            existingReport.UpdatedAt =
                DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok(existingReport);
        }

        // DELETE: api/Report/1
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteReport(int id)
        {
            var report = await _context.Reports
                .FindAsync(id);

            if (report == null)
            {
                return NotFound();
            }

            _context.Reports.Remove(report);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Report deleted successfully"
            });
        }
    }
}