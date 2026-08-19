import React, { useState, useEffect } from "react";
import InvoiceForm from "./components/InvoiceForm";
import TaxInvoice from "./components/TaxInvoice";
import {
  getNextInvoiceNumber,
  createInvoice,
  createReport,
} from "./services/invoiceService";
import ReportPages3And4 from "./components/ReportPages3And4";

const COMPANY = {
  name: "Disha Systems",
  address:
    "Shop No.7, Anandwan Colony, Opp To. Boys Town School, College Road, Nashik.",
  phone: "+91 8600636863",
};

const getToday = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// =====================================================
// EMPTY INVOICE
// =====================================================

const getEmptyInvoice = () => ({
  invoiceId: null,

  // Invoice number is assigned/displayed but saved only on Done.
  invoiceNumber: "",

  date: getToday(),

  customerName: "",
  customerAddress: "",
  customerTaluka: "",
  customerDistrict: "",
  shipTo: "",

  orderReference: "",

  gstin: "",
  pan: "",

  sgstRate: 9,
  cgstRate: 9,

  paymentCity: "Niphad",

  items: [
    {
      description: "",
      details: "",
      quantity: 0,
      price: 0,
    },
  ],

  basicAmount: 0,
  sgstAmount: 0,
  cgstAmount: 0,
  netPay: 0,
});

function App() {
  const [showInvoice, setShowInvoice] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const [invoiceGenerated, setInvoiceGenerated] = useState(false);
  const [invoiceSaved, setInvoiceSaved] = useState(false);

  const [invoice, setInvoice] = useState(getEmptyInvoice);
  const [invoiceNumber, setInvoiceNumber] = useState("");

  // =====================================================
  // LOAD INVOICE NUMBER
  // =====================================================

  useEffect(() => {
    loadInvoiceNumber();
  }, []);

  const loadInvoiceNumber = async () => {
    try {
      const number = await getNextInvoiceNumber();

      setInvoiceNumber(number);

      setInvoice((previous) => ({
        ...previous,
        invoiceNumber: number,
      }));
    } catch (error) {
      console.error("Invoice number error:", error);
    }
  };

  // =====================================================
  // OPEN REPORT
  // =====================================================

  const openReport = () => {
    setShowReport(true);
  };

  const closeReport = () => {
    setShowReport(false);
  };

  // =====================================================
  // GENERATE INVOICE
  // =====================================================

  const generateInvoice = (data) => {
    const updatedItems = (data.items || []).map((item) => {
      const quantity = Number(item.quantity || 0);
      const price = Number(item.price || 0);

      return {
        ...item,
        quantity,
        price,
        amount: quantity * price,
      };
    });

    const basicAmount = updatedItems.reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

    const sgstAmount =
      (basicAmount * Number(data.sgstRate || 0)) / 100;

    const cgstAmount =
      (basicAmount * Number(data.cgstRate || 0)) / 100;

    const netPay =
      basicAmount + sgstAmount + cgstAmount;

    setInvoice({
      ...data,

      // Keep the currently displayed invoice number.
      invoiceNumber,

      items: updatedItems,

      basicAmount,
      sgstAmount,
      cgstAmount,
      netPay,
    });

    setInvoiceGenerated(true);
    setShowInvoice(true);
  };

  // =====================================================
  // BACK FROM INVOICE
  // =====================================================

  const goBack = () => {
    // Keep the current invoice draft unchanged.
    setShowInvoice(false);
  };

  // =====================================================
  // DONE - SAVE INVOICE
  // =====================================================

 const handleDone = async () => {
  try {
    // ==========================================
    // 1. SAVE INVOICE
    // ==========================================

    const savedInvoice = await createInvoice(invoice);

    console.log(
      "Invoice saved:",
      savedInvoice
    );


    // ==========================================
    // 2. PREPARE REPORT DATA
    // ==========================================

    const baseAmount =
      Number(invoice.basicAmount || 0);

    const gstRate =
      Number(invoice.sgstRate || 0) +
      Number(invoice.cgstRate || 0);

    const gstAmount =
      Math.round(
        Number(invoice.sgstAmount || 0) +
        Number(invoice.cgstAmount || 0)
      );

    const finalAmount =
      Number(invoice.netPay || 0);


    const reportData = {
      // You can change this if quotation number
      // is different from invoice number.
      quotationNumber:
        invoice.invoiceNumber,

      quotationDate:
        invoice.date || getToday(),

      quotationValidity:
        "30 दिवस",

      customerName:
        invoice.customerName || "",

      customerAddress:
        invoice.customerAddress || "",

      baseAmount:
        baseAmount,

      gstMode:
        "excluded",

      gstRate:
        gstRate,

      gstAmount:
        gstAmount,

      finalAmount:
        finalAmount,

      tipText:
        "",

      amcAmount:
        8000,
    };


    console.log(
      "Report data:",
      reportData
    );


    // ==========================================
    // 3. SAVE REPORT
    // ==========================================

    const savedReport =
      await createReport(reportData);


    console.log(
      "Report saved:",
      savedReport
    );


    // ==========================================
    // 4. BOTH SAVED SUCCESSFULLY
    // ==========================================

    alert(
      "Invoice and Report saved successfully!"
    );


    // ==========================================
    // 5. GET NEXT INVOICE NUMBER
    // ==========================================

    const nextNumber =
      await getNextInvoiceNumber();


    setInvoiceNumber(nextNumber);


    // ==========================================
    // 6. RESET INPUT FORM
    // ==========================================

    setInvoice({
      ...getEmptyInvoice(),

      invoiceNumber:
        nextNumber,
    });


    setInvoiceGenerated(false);

    setInvoiceSaved(true);

    setShowInvoice(false);

    setShowReport(false);

  } catch (error) {

    console.error(
      "Failed to save Invoice/Report:",
      error
    );


    alert(
      "Failed to save Invoice or Report\n\n" +
      error.message
    );
  }
};

  // =====================================================
  // REPORT DONE - SAVE REPORT
  // =====================================================
  //
  // IMPORTANT:
  // ReportPages3And4 must call onDone(reportData).
  // This function receives the values from the report
  // component and saves them to the Reports table.
  //
  // =====================================================

  const handleReportDone = async (reportData = {}) => {
    try {
      const dataToSave = {
        quotationNumber:
          reportData.quotationNumber ||
          invoice.invoiceNumber ||
          "",

        quotationDate:
          reportData.quotationDate ||
          invoice.date ||
          getToday(),

        quotationValidity:
          reportData.quotationValidity ||
          "30 दिवस",

        customerName:
          reportData.customerName ||
          invoice.customerName ||
          "",

        customerAddress:
          reportData.customerAddress ||
          invoice.customerAddress ||
          "",

        baseAmount:
          Number(
            reportData.baseAmount ??
              invoice.basicAmount ??
              0
          ),

        gstMode:
          reportData.gstMode ||
          "excluded",

        gstRate:
          Number(reportData.gstRate ?? 18),

        gstAmount:
          Math.round(
            Number(reportData.gstAmount ?? 0)
          ),

        finalAmount:
          Number(
            reportData.finalAmount ??
              invoice.basicAmount ??
              0
          ),

        tipText:
          reportData.tipText || "",

        amcAmount:
          Number(reportData.amcAmount ?? 8000),
      };

      console.log(
        "REPORT DATA BEING SAVED:",
        dataToSave
      );

      const savedReport =
        await createReport(dataToSave);

      console.log(
        "REPORT SAVED IN DATABASE:",
        savedReport
      );

      setShowReport(false);

      alert(
        "Report saved successfully!"
      );
    } catch (error) {
      console.error(
        "REPORT SAVE ERROR:",
        error
      );

      alert(
        "Report save failed.\n\n" +
          error.message
      );
    }
  };

  // =====================================================
  // SHOW REPORT
  // =====================================================

  if (showReport) {
    return (
      <ReportPages3And4
        baseAmount={invoice.basicAmount}
        customerName={invoice.customerName}
        customerAddress={invoice.customerAddress}
        quotationNumber={invoice.invoiceNumber}
        quotationDate={invoice.date}
        onBack={closeReport}
        onDone={handleReportDone}
      />
    );
  }

  // =====================================================
  // SHOW INVOICE
  // =====================================================

  if (showInvoice) {
    return (
      <TaxInvoice
        invoice={invoice}
        company={COMPANY}
        onBack={goBack}
        onDone={handleDone}
      />
    );
  }

  // =====================================================
  // SHOW FORM
  // =====================================================

  return (
    <InvoiceForm
      invoice={invoice}
      setInvoice={setInvoice}
      onGenerate={generateInvoice}
      onReport={openReport}
    />
  );
}

export default App;