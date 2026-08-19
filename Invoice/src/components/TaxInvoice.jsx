import React from "react";
import Barcode from "react-barcode";

const Invoice = ({ invoice = {}, onBack, onDone, onReportDone }) => {
  // =====================================================
  // FORMAT AMOUNT
  // =====================================================

  const formatAmount = (value) => {
    if (value === undefined || value === null || value === "") {
      return "";
    }

    return Number(value).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "";

    const d = new Date(date);

    if (isNaN(d.getTime())) {
      return date;
    }

    return d.toLocaleDateString("en-GB");
  };

  // =====================================================
  // ITEMS
  // =====================================================

  const items = (invoice.items || []).map((item) => {
    const quantity = Number(item.quantity || 0);
    const price = Number(item.price || 0);

    const amount = quantity * price;

    return {
      ...item,
      quantity,
      price,
      calculatedAmount: amount,
    };
  });

  // =====================================================
  // BASIC AMOUNT
  // =====================================================

  const basicAmount = items.reduce(
    (total, item) => total + Number(item.calculatedAmount || 0),
    0,
  );

  // =====================================================
  // SGST
  // =====================================================

  const sgstRate = Number(invoice.sgstRate || 0);

  const sgstAmount = (basicAmount * sgstRate) / 100;

  // =====================================================
  // CGST
  // =====================================================

  const cgstRate = Number(invoice.cgstRate || 0);

  const cgstAmount = (basicAmount * cgstRate) / 100;

  // =====================================================
  // NET PAY
  // =====================================================

  const netPay = basicAmount + sgstAmount + cgstAmount;

  // =====================================================
  // PRINT
  // =====================================================

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <style>
        {`

          * {
            box-sizing: border-box;
          }


          html,
          body,
          #root {
            margin: 0;
            padding: 0;
            width: 100%;
          }


          body {
            font-family: Arial, Helvetica, sans-serif;
            background: #e5e5e5;
            color: #222;
          }


          /* =================================================
             SCREEN
             ================================================= */

          .invoice-page {
            width: 100%;
            min-height: 100vh;

            background: #e5e5e5;

            padding-top: 30px;
            padding-bottom: 30px;
          }


          /* =================================================
             BUTTONS
             ================================================= */

          .invoice-actions {
            width: 210mm;

            margin: 0 auto 20px auto;

            display: flex;
            justify-content: space-between;
            align-items: center;
          }


          /* =================================================
             A4 PAPER
             ================================================= */

          .a4-paper {
            width: 210mm;
            height: 297mm;

            margin: 0 auto;

            padding: 10mm;

            background: #ffffff;

            box-shadow:
              0 5px 25px rgba(0, 0, 0, 0.20);

            overflow: hidden;
          }


          /* =================================================
             INNER TAX INVOICE BORDER

             IMPORTANT:
             The invoice is NOT 210mm anymore.

             It fills the available area INSIDE
             the A4 paper.
             ================================================= */

          .tax-invoice {
            width: 100%;
            height: 100%;

            border: 1px solid #555;

            background: #ffffff;

            overflow: hidden;

            display: flex;
            flex-direction: column;
          }


          /* =================================================
             HEADER
             ================================================= */

          .invoice-header {
            min-height: 78px;

            display: flex;

            justify-content: space-between;

            align-items: stretch;

            border-bottom: 1px solid #777;

            flex-shrink: 0;
          }


          .header-left {
            min-width: 0;

            display: flex;

            align-items: center;

            gap: 18px;

            padding: 15px 12px;
          }


          .header-title {
            margin: 0;

            font-size: 25px;

            font-weight: 800;

            white-space: nowrap;
          }


          .company-name {
            margin: 0;

            font-size: 16px;

            font-weight: 600;

            white-space: nowrap;
          }


          .header-right {
            width: 190px;

            min-width: 190px;

            padding: 8px;

            text-align: right;

            overflow: hidden;
          }


          .invoice-number {
            margin-bottom: 4px;

            white-space: nowrap;

            font-size: 12px;
          }


          .barcode-box {
            width: 180px;
            height: 42px;

            display: flex;

            justify-content: flex-end;

            align-items: center;

            overflow: visible;

            flex-shrink: 0;
          }

          .barcode-box svg {
            display: block !important;
            width: auto !important;
            height: 36px !important;
            max-width: none !important;
            min-width: 0 !important;
            flex-shrink: 0 !important;
          }


          /* =================================================
             BILL TO / SHIP TO
             ================================================= */

          .customer-section {
            display: grid;

            grid-template-columns: 1fr 1fr;

            min-height: 88px;

            border-bottom: 1px solid #777;

            flex-shrink: 0;
          }


          .bill-to,
          .ship-to {
            min-width: 0;

            padding: 7px;

            overflow: hidden;

            word-break: break-word;

            overflow-wrap: anywhere;
          }


          .bill-to {
            border-right: 1px solid #777;
          }


          .customer-label {
            margin: 0 0 5px 0;

            color: #777;
          }


          .customer-text {
            margin: 3px 0;

            white-space: pre-wrap;

            word-break: break-word;

            overflow-wrap: anywhere;

            max-width: 100%;
          }


          /* =================================================
             ORDER REFERENCE
             ================================================= */

          .order-reference {
            height: 42px;

            display: flex;

            align-items: center;

            gap: 8px;

            padding: 8px 20px;

            border-bottom: 1px solid #777;

            flex-shrink: 0;

            min-width: 0;
          }


          .order-label {
            white-space: nowrap;
          }


          .order-value {
            height: 20px;

            flex: 1;

            min-width: 0;

            border: 1px solid #aaa;

            padding: 1px 5px;

            overflow: hidden;

            overflow-wrap: anywhere;
          }


          /* =================================================
             ITEMS TABLE
             ================================================= */

          .invoice-table {
            width: 100%;

            border-collapse: collapse;

            table-layout: fixed;

            font-size: 11px;

            flex-shrink: 0;
          }


          .invoice-table th,
          .invoice-table td {
            overflow: hidden;

            word-break: break-word;

            overflow-wrap: anywhere;
          }


          .particular-column {
            width: 52%;
          }


          .quantity-column {
            width: 12%;
          }


          .price-column {
            width: 17%;
          }


          .amount-column {
            width: 19%;
          }


          .table-header {
            background: #d5d5d5;

            border-right: 1px solid #aaa;

            border-bottom: 1px solid #777;

            padding: 7px;

            font-weight: 600;
          }


          .table-cell {
            padding: 8px 7px;

            vertical-align: top;

            border-right: 1px solid #aaa;

            border-bottom: 1px solid #aaa;

            overflow-wrap: anywhere;

            word-break: break-word;
          }


          .table-cell:last-child {
            border-right: none;
          }


          .text-left {
            text-align: left;
          }


          .text-center {
            text-align: center;

            white-space: normal;
          }


          .text-right {
            text-align: right;

            white-space: normal;

            overflow-wrap: anywhere;

            word-break: break-word;
          }


          .item-description {
            font-weight: 600;

            overflow-wrap: anywhere;

            word-break: break-word;
          }


          .item-details {
            margin: 5px 0 0 0;

            white-space: pre-wrap;

            overflow-wrap: anywhere;

            word-break: break-word;
          }


          .number-value {
            width: 100%;

            text-align: right;

            white-space: normal;

            overflow-wrap: anywhere;

            word-break: break-word;
          }


          /* Empty table space */

          .empty-table-space {
            height: 145px;
          }


          /* =================================================
             AMOUNT SUMMARY
             ================================================= */

          .amount-summary {
            width: 100%;

            border-top: 1px solid #777;

            flex-shrink: 0;
          }


          .amount-row {
            min-height: 25px;

            display: grid;

            grid-template-columns: minmax(0, 1fr) 32mm;

            align-items: center;

            border-bottom: 1px solid #aaa;
          }


          .amount-label {
            min-width: 0;

            text-align: right;

            padding: 4px 8px;

            overflow-wrap: break-word;
          }


          .amount-value {
            min-width: 0;

            padding: 4px 7px;

            text-align: right;

            white-space: normal;

            overflow-wrap: anywhere;

            word-break: break-word;
          }


          .net-pay-row {
            min-height: 32px;

            font-size: 13px;

            font-weight: 700;
          }


          /* =================================================
             FOOTER
             ================================================= */

          .invoice-footer {
            min-height: 105px;

            display: flex;

            justify-content: space-between;

            padding: 12px 8px;

            flex-shrink: 0;

            overflow: hidden;
          }


          .footer-left {
            min-width: 0;

            max-width: 60%;

            overflow-wrap: anywhere;

            word-break: break-word;
          }


          .footer-heading {
            margin: 0 0 18px 0;

            font-size: 13px;
          }


          .footer-text {
            margin: 7px 0;

            overflow-wrap: anywhere;

            word-break: break-word;
          }


          .signature {
            width: 180px;

            min-width: 150px;

            text-align: center;

            overflow: hidden;
          }


          .signature-title {
            margin: 0;

            white-space: nowrap;
          }


          .authorized {
            margin-top: 50px;

            font-size: 11px;

            white-space: nowrap;
          }


          /* =================================================
             PAYMENT NOTE
             ================================================= */

          .payment-note {
            text-align: center;

            padding: 8px 25px;

            border-top: 1px solid #ddd;

            font-size: 10px;

            line-height: 1.4;

            overflow-wrap: anywhere;

            word-break: break-word;

            flex-shrink: 0;
          }


          /* =================================================
             COMPANY FOOTER
             ================================================= */

          .company-footer {
            padding: 8px;

            text-align: center;

            border-top: 1px solid #777;

            font-size: 10px;

            line-height: 1.4;

            overflow-wrap: anywhere;

            word-break: break-word;

            flex-shrink: 0;
          }


          /* =================================================
             PRINT
             ================================================= */

          @media print {

            html,
            body,
            #root {
              width: 210mm !important;

              height: 297mm !important;

              margin: 0 !important;

              padding: 0 !important;

              background: #ffffff !important;

              overflow: hidden !important;
            }


            .invoice-page {
              width: 210mm !important;

              height: 297mm !important;

              min-height: 297mm !important;

              padding: 0 !important;

              margin: 0 !important;

              background: #ffffff !important;

              overflow: hidden !important;
            }


            .invoice-actions {
              display: none !important;
            }


            .a4-paper {
              width: 210mm !important;

              height: 297mm !important;

              margin: 0 !important;

              padding: 10mm !important;

              background: #ffffff !important;

              box-shadow: none !important;

              overflow: hidden !important;
            }


            .tax-invoice {
              width: 100% !important;

              height: 100% !important;

              border: 1px solid #555 !important;

              overflow: hidden !important;
            }

            /* Keep barcode dimensions fixed during printing.
               Prevent browser print layout from shrinking the SVG. */
            .barcode-box {
              width: 180px !important;
              height: 42px !important;
              display: flex !important;
              justify-content: flex-end !important;
              align-items: center !important;
              overflow: visible !important;
              flex-shrink: 0 !important;
            }

            .barcode-box svg {
              display: block !important;
              width: auto !important;
              height: 36px !important;
              max-width: none !important;
              min-width: 0 !important;
              flex: 0 0 auto !important;
            }

            @page {
              size: A4 portrait;
              margin: 0;
            }
          }

        `}
      </style>

      {/* =====================================================
          PAGE
          ===================================================== */}

      <div className="invoice-page">
        {/* =====================================================
            ACTION BUTTONS
            ===================================================== */}

        <div className="invoice-actions">
          <button
            onClick={onBack}
            style={{
              padding: "11px 20px",
              background: "#ffffff",
              color: "#222",
              border: "1px solid #d1d5db",
              borderRadius: "7px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            ← Back
          </button>

          <button
            onClick={handlePrint}
            style={{
              padding: "11px 22px",
              background: "#111827",
              color: "#ffffff",
              border: "none",
              borderRadius: "7px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            🖨 Print Invoice
          </button>
          <button
            onClick={async () => {
              try {
                if (typeof onReportDone === "function") {
                  await onReportDone();
                } else if (typeof onDone === "function") {
                  await onDone();
                }
              } catch (error) {
                console.error("Report save error:", error);
              }
            }}
            style={{
              padding: "11px 22px",
              background: "#16a34a",
              color: "#ffffff",
              border: "none",
              borderRadius: "7px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            ✓ Done
          </button>
        </div>

        {/* =====================================================
            A4 PAPER
            ===================================================== */}

        <div className="a4-paper">
          {/* =================================================
              TAX INVOICE BORDER
              ================================================= */}

          <div className="tax-invoice">
            {/* =================================================
                HEADER
                ================================================= */}

            <div className="invoice-header">
              <div className="header-left">
                <h1 className="header-title">TAX INVOICE</h1>

                <h2 className="company-name">Disha Systems</h2>
              </div>

              <div className="header-right">
                <div className="invoice-number">
                  <span>Invoice:</span>

                  <strong>{invoice.invoiceNumber || ""}</strong>
                </div>

                <div className="barcode-box">
                  <Barcode
                    value={String(invoice.invoiceNumber || "000000").trim()}
                    format="CODE128"
                    width={1.8}
                    height={36}
                    displayValue={false}
                    margin={0}
                    marginTop={0}
                    marginBottom={0}
                    marginLeft={0}
                    marginRight={0}
                  />
                </div>

                <div className="invoice-number">
                  <span>Date:</span>

                  <strong>{formatDate(invoice.date)}</strong>
                </div>
              </div>
            </div>

            {/* =================================================
                BILL TO / SHIP TO
                ================================================= */}

            <div className="customer-section">
              {/* BILL TO */}

              <div className="bill-to">
                <p className="customer-label">Bill To</p>

                <strong className="customer-text">
                  {invoice.customerName || ""}
                </strong>

                <p className="customer-text">{invoice.customerAddress || ""}</p>

                <p className="customer-text">{invoice.customerTaluka || ""}</p>

                <p className="customer-text">
                  {invoice.customerDistrict || ""}
                </p>
              </div>

              {/* SHIP TO */}

              <div className="ship-to">
                <p className="customer-label">Ship To</p>

                <p className="customer-text">{invoice.shipTo || ""}</p>
              </div>
            </div>

            {/* =================================================
                ORDER REFERENCE
                ================================================= */}

            <div className="order-reference">
              <span className="order-label">Order Reference:</span>

              <div className="order-value">{invoice.orderReference || ""}</div>
            </div>

            {/* =================================================
                ITEMS TABLE
                ================================================= */}

            <table className="invoice-table">
              <thead>
                <tr>
                  <th className="table-header particular-column text-left background-grey">
                    Particulars
                  </th>

                  <th className="table-header quantity-column text-center">
                    Qty
                  </th>

                  <th className="table-header price-column text-right">
                    Price
                  </th>

                  <th className="table-header amount-column text-right">
                    Amount
                  </th>
                </tr>
              </thead>

              <tbody>
                {items.map((item, index) => (
                  <tr key={index}>
                    {/* DESCRIPTION */}

                    <td className="table-cell particular-column">
                      <div className="item-description">
                        {item.description || ""}
                      </div>

                      <div className="item-details">{item.details || ""}</div>
                    </td>

                    {/* QUANTITY */}

                    <td className="table-cell quantity-column text-center">
                      <div className="number-value">{item.quantity}</div>
                    </td>

                    {/* PRICE */}

                    <td className="table-cell price-column text-right">
                      <div className="number-value">
                        {formatAmount(item.price)}
                      </div>
                    </td>

                    {/* AMOUNT */}

                    <td className="table-cell amount-column text-right">
                      <div className="number-value">
                        {formatAmount(item.calculatedAmount)}
                      </div>
                    </td>
                  </tr>
                ))}

                {/* EMPTY SPACE */}

                <tr>
                  <td
                    className="empty-table-space"
                    style={{
                      borderRight: "1px solid #aaa",
                    }}
                  />

                  <td
                    style={{
                      borderRight: "1px solid #aaa",
                    }}
                  />

                  <td
                    style={{
                      borderRight: "1px solid #aaa",
                    }}
                  />

                  <td />
                </tr>
              </tbody>
            </table>

            {/* =================================================
                AMOUNT SUMMARY
                ================================================= */}

            <div className="amount-summary">     
              {/* BASIC */}

              <div className="amount-row">
                <div className="amount-label">Basic Amount</div>

                <strong className="amount-value">
                  {formatAmount(basicAmount)}
                </strong>
              </div>

              {/* SGST */}

              <div className="amount-row">
                <div className="amount-label"># SGST @ {sgstRate}%</div>

                <div className="amount-value">{formatAmount(sgstAmount)}</div>
              </div>

              {/* CGST */}

              <div className="amount-row">
                <div className="amount-label"># CGST @ {cgstRate}%</div>

                <div className="amount-value">{formatAmount(cgstAmount)}</div>
              </div>

              {/* NET PAY */}

              <div className="amount-row net-pay-row">
                <strong className="amount-label">Net Pay</strong>

                <strong className="amount-value">{formatAmount(netPay)}</strong>
              </div>
            </div>

            {/* =================================================
                FOOTER
                ================================================= */}

            <div className="invoice-footer">
              {/* LEFT */}

              <div className="footer-left">
                <h3 className="footer-heading">
                  WE APPRECIATE YOUR BUSINESS!!
                </h3>

                <p className="footer-text">
                  <strong>GSTIN/UIN:</strong> {invoice.gstin || ""}
                </p>

                <p className="footer-text">
                  <strong>PAN:</strong> {invoice.pan || ""}
                </p>
              </div>

              {/* SIGNATURE */}

              <div className="signature">
                <p className="signature-title">For Disha Systems</p>

                <div className="authorized">Authorized Signatory</div>
              </div>
            </div>

            {/* =================================================
                PAYMENT NOTE
                ================================================= */}

            <div className="payment-note">
              Payments can be made by cheque or demand draft issued in favor of
              Disha Systems and should be payable at {invoice.paymentCity || ""}
              .
            </div>

            {/* =================================================
                COMPANY FOOTER
                ================================================= */}

            <div className="company-footer">
              <strong>
                Shop No.7, Anandwan Colony, Opp To. Boys Town School, College
                Road, Nashik.
              </strong>
              <br />
              +91 8600636863
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Invoice;
