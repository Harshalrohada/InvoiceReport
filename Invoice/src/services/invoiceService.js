const API_URL =
  "http://localhost:5157/api/Invoice";


// =====================================================
// CREATE INVOICE
// =====================================================

export const createInvoice = async (invoice) => {

  const response = await fetch(
    API_URL,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({

        invoiceNumber:
          invoice.invoiceNumber,

        invoiceDate:
          invoice.date,

        customerName:
          invoice.customerName,

        customerAddress:
          invoice.customerAddress,

        customerTaluka:
          invoice.customerTaluka,

        customerDistrict:
          invoice.customerDistrict,

        shipTo:
          invoice.shipTo,

        orderReference:
          invoice.orderReference,

        gstin:
          invoice.gstin,

        pan:
          invoice.pan,

        sgstRate:
          Number(invoice.sgstRate || 0),

        cgstRate:
          Number(invoice.cgstRate || 0),

        paymentCity:
          invoice.paymentCity ||
          "Nashik",

        items:
          (invoice.items || []).map(
            (item) => ({
              description:
                item.description || "",

              details:
                item.details || "",

              quantity:
                Number(
                  item.quantity || 0
                ),

              price:
                Number(
                  item.price || 0
                ),
            })
          ),
      }),
    }
  );

  const text =
    await response.text();

  if (!response.ok) {
    throw new Error(
      `API Error ${response.status}: ${text}`
    );
  }

  return JSON.parse(text);
};


// =====================================================
// GET CUSTOMERS FROM EXISTING INVOICE API
// =====================================================

export const getCustomers = async () => {

  const response = await fetch(
    API_URL
  );

  const text =
    await response.text();

  if (!response.ok) {
    throw new Error(
      `Customer API Error ${response.status}: ${text}`
    );
  }

  if (!text) {
    return [];
  }

  const invoices =
    JSON.parse(text);

  if (!Array.isArray(invoices)) {
    return [];
  }

  const customerMap =
    new Map();

  invoices.forEach((invoice) => {

    const customerName =
      invoice.customerName?.trim();

    // Ignore invoices without customer
    if (!customerName) {
      return;
    }

    const key =
      `${customerName}|${invoice.customerAddress || ""}`
        .toLowerCase();

    if (!customerMap.has(key)) {

      customerMap.set(
        key,
        {
          customerID:
            invoice.invoiceId,

          customerName:
            customerName,

          customerAddress:
            invoice.customerAddress ||
            "",

          customerTaluka:
            invoice.customerTaluka ||
            "",

          customerDistrict:
            invoice.customerDistrict ||
            "",

          shipTo:
            invoice.shipTo ||
            "",
        }
      );
    }
  });

  return Array.from(
    customerMap.values()
  );
};


// =====================================================
// GET NEXT INVOICE NUMBER
// =====================================================

export const getNextInvoiceNumber = async () => {

  const response = await fetch(
    `${API_URL}/next-number`
  );

  const text =
    await response.text();

  if (!response.ok) {
    throw new Error(
      `API Error ${response.status}: ${text}`
    );
  }

  const data =
    JSON.parse(text);

  return data.invoiceNumber;
};


// =====================================================
// REPORT API
// =====================================================

const REPORT_API_URL =
  "http://localhost:5157/api/Report";


// =====================================================
// CREATE REPORT
// =====================================================

export const createReport = async (report) => {

  const response = await fetch(
    REPORT_API_URL,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({

        quotationNumber:
          report.quotationNumber,

        quotationDate:
          report.quotationDate,

        quotationValidity:
          report.quotationValidity ||
          "30 दिवस",

        customerName:
          report.customerName,

        customerAddress:
          report.customerAddress,

        baseAmount:
          Number(
            report.baseAmount || 0
          ),

        gstMode:
          report.gstMode ||
          "excluded",

        gstRate:
          Number(
            report.gstRate || 0
          ),

        gstAmount:
          Math.round(
            Number(
              report.gstAmount || 0
            )
          ),

        finalAmount:
          Number(
            report.finalAmount || 0
          ),

        tipText:
          report.tipText || "",

        amcAmount:
          Number(
            report.amcAmount || 0
          ),
      }),
    }
  );

  const text =
    await response.text();

  if (!response.ok) {
    throw new Error(
      `Report API Error ${response.status}: ${text}`
    );
  }

  return JSON.parse(text);
};


// =====================================================
// GET ALL REPORTS
// =====================================================

export const getReports = async () => {

  const response = await fetch(
    REPORT_API_URL
  );

  const text =
    await response.text();

  if (!response.ok) {
    throw new Error(
      `Report API Error ${response.status}: ${text}`
    );
  }

  return JSON.parse(text);
};


// =====================================================
// GET REPORT BY ID
// =====================================================

export const getReportById = async (
  reportId
) => {

  const response = await fetch(
    `${REPORT_API_URL}/${reportId}`
  );

  const text =
    await response.text();

  if (!response.ok) {
    throw new Error(
      `Report API Error ${response.status}: ${text}`
    );
  }

  return JSON.parse(text);
};


// =====================================================
// DELETE REPORT
// =====================================================

export const deleteReport = async (
  reportId
) => {

  const response = await fetch(
    `${REPORT_API_URL}/${reportId}`,
    {
      method: "DELETE",
    }
  );

  const text =
    await response.text();

  if (!response.ok) {
    throw new Error(
      `Report API Error ${response.status}: ${text}`
    );
  }

  return JSON.parse(text);
};