import React, { useEffect, useState } from "react";

function InvoiceForm({ invoice, setInvoice, onGenerate, onReport }) {
  const [invalidFields, setInvalidFields] = useState({});
  const [toast, setToast] = useState(null);

  // ------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------

  const updateField = (field, value) => {
    setInvoice((prev) => ({
      ...prev,
      [field]: value,
    }));

    setInvalidFields((prev) => ({
      ...prev,
      [field]: false,
    }));
  };
  

  const updateItem = (index, field, value) => {
    setInvoice((prev) => {
      const items = Array.isArray(prev.items) ? [...prev.items] : [];

      items[index] = {
        ...items[index],
        [field]: value,
      };

      return {
        ...prev,
        items,
      };
    });

    setInvalidFields((prev) => ({
      ...prev,
      [`item-${index}-${field}`]: false,
    }));
  };

  const addItem = () => {
    setInvoice((prev) => ({
      ...prev,
      items: [
        ...(Array.isArray(prev.items) ? prev.items : []),
        {
          description: "",
          details: "",
          quantity: 1,
          price: "",
          amount: 0,
        },
      ],
    }));
  };

  const removeItem = (index) => {
    setInvoice((prev) => {
      const items = Array.isArray(prev.items) ? prev.items : [];

      if (items.length <= 1) {
        return prev;
      }

      return {
        ...prev,
        items: items.filter((_, i) => i !== index),
      };
    });
  };

  // ------------------------------------------------------------
  // Toast
  // ------------------------------------------------------------

  const showToast = (fields) => {
    setToast({
      title: "Required fields missing",
      message:
        fields.length === 1
          ? `${fields[0]} is required.`
          : `${fields.length} required fields need your attention.`,
      fields,
    });
  };

  const closeToast = () => {
    setToast(null);
  };

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [toast]);

  // ------------------------------------------------------------
  // Validation
  // ------------------------------------------------------------

  const validateInvoice = () => {
    const invalid = {};
    const missingFields = [];
    const items = Array.isArray(invoice?.items) ? invoice.items : [];

    if (!invoice?.customerName?.trim()) {
      invalid.customerName = true;
      missingFields.push("Customer Name");
    }

    if (!invoice?.customerAddress?.trim()) {
      invalid.customerAddress = true;
      missingFields.push("Customer Address");
    }

    if (items.length === 0) {
      missingFields.push("At least one Invoice Item");
    }

    items.forEach((item, index) => {
      if (!item?.description?.trim()) {
        invalid[`item-${index}-description`] = true;
        missingFields.push(`Item ${index + 1} - Particular`);
      }

      if (
        item?.quantity === "" ||
        item?.quantity === null ||
        item?.quantity === undefined ||
        Number(item.quantity) <= 0
      ) {
        invalid[`item-${index}-quantity`] = true;
        missingFields.push(`Item ${index + 1} - Quantity`);
      }

      if (
        item?.price === "" ||
        item?.price === null ||
        item?.price === undefined ||
        Number(item.price) < 0
      ) {
        invalid[`item-${index}-price`] = true;
        missingFields.push(`Item ${index + 1} - Price`);
      }
    });

    setInvalidFields(invalid);

    if (missingFields.length > 0) {
      showToast(missingFields);
      return false;
    }

    return true;
  };

  const handleGenerate = () => {
    if (!validateInvoice()) return;

    if (typeof onGenerate === "function") {
      onGenerate(invoice);
    }
  };

  // ------------------------------------------------------------
  // Reusable labels
  // ------------------------------------------------------------

  const RequiredLabel = ({ children }) => (
    <label className="field-label">
      <span className="required-star">*</span>
      {children}
    </label>
  );

  const OptionalLabel = ({ children }) => (
    <label className="field-label">
      {children}
      <span className="optional-text">Optional</span>
    </label>
  );

  const fieldClass = (field) =>
    invalidFields[field] ? "form-input input-invalid" : "form-input";

  const items = Array.isArray(invoice?.items) ? invoice.items : [];

  return (
    <>
      <style>{`
        * {
          box-sizing: border-box;
        }

        .invoice-form-page {
          min-height: 100vh;
          padding: 28px 20px 50px;
          background:
            radial-gradient(
              circle at top left,
              rgba(37, 99, 235, 0.08),
              transparent 30%
            ),
            #eef2f7;
          font-family:
            Inter,
            Arial,
            Helvetica,
            sans-serif;
          color: #111827;
        }

        .invoice-container {
          width: min(1100px, 100%);
          margin: 0 auto;
        }

        /* Header */

        .invoice-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 18px 22px;
          margin-bottom: 18px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          box-shadow: 0 8px 25px rgba(15, 23, 42, 0.06);
        }

        .brand-section {
          display: flex;
          align-items: center;
          gap: 15px;
          min-width: 0;
        }

        .logo-box {
          width: 115px;
          height: 62px;
          flex: 0 0 115px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          border-radius: 8px;
          overflow: hidden;
        }

        .logo-box img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }

        .page-title {
          margin: 0;
          font-size: 24px;
          font-weight: 800;
          color: #111827;
        }

        .page-subtitle {
          margin: 5px 0 0;
          color: #64748b;
          font-size: 12px;
        }

        .invoice-number {
          padding: 10px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          background: #f8fafc;
          color: #64748b;
          font-size: 12px;
          white-space: nowrap;
        }

        .invoice-number strong {
          color: #111827;
          font-size: 13px;
        }

        /* Notice */

        .required-notice {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 11px 14px;
          margin-bottom: 18px;
          border: 1px solid #fed7aa;
          border-radius: 9px;
          background: #fff7ed;
          color: #9a3412;
          font-size: 12px;
        }

        .notice-star {
          color: #dc2626;
          font-size: 17px;
          font-weight: 900;
        }

        /* Cards */

        .form-card {
          margin-bottom: 18px;
          padding: 22px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 13px;
          box-shadow: 0 5px 18px rgba(15, 23, 42, 0.04);
        }

        .section-title {
          margin: 0 0 5px;
          font-size: 17px;
          font-weight: 800;
          color: #111827;
        }

        .section-description {
          margin: 0 0 20px;
          color: #64748b;
          font-size: 12px;
        }

        /* Fields */

        .grid-2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .grid-3 {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .grid-4 {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }

        .field {
          min-width: 0;
        }

        .field-full {
          grid-column: 1 / -1;
        }

        .field-label {
          display: block;
          margin-bottom: 7px;
          color: #374151;
          font-size: 13px;
          font-weight: 700;
        }

        .required-star {
          margin-right: 4px;
          color: #dc2626;
          font-size: 17px;
          font-weight: 900;
        }

        .optional-text {
          margin-left: 6px;
          color: #94a3b8;
          font-size: 10px;
          font-weight: 500;
        }

        .form-input {
          width: 100%;
          min-height: 42px;
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          outline: none;
          background: #ffffff;
          color: #111827;
          font-family: inherit;
          font-size: 13px;
          transition: 0.2s ease;
        }

        textarea.form-input {
          min-height: 88px;
          resize: vertical;
        }

        .form-input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.10);
        }

        .input-invalid {
          border: 2px solid #dc2626 !important;
          background: #fff7f7 !important;
        }

        .input-error-text {
          margin-top: 5px;
          color: #dc2626;
          font-size: 11px;
          font-weight: 600;
        }

        .disabled-input {
          background: #f3f4f6;
          color: #6b7280;
          cursor: not-allowed;
        }

        /* Items */

        .items-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 20px;
        }

        .add-item-button {
          border: none;
          border-radius: 8px;
          padding: 10px 15px;
          background: #2563eb;
          color: #ffffff;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
        }

        .add-item-button:hover {
          background: #1d4ed8;
        }

        .item-card {
          padding: 17px;
          margin-bottom: 13px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          background: #f8fafc;
        }

        .item-card:last-child {
          margin-bottom: 0;
        }

        .item-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .item-title {
          margin: 0;
          color: #111827;
          font-size: 13px;
          font-weight: 800;
        }

        .item-hint {
          margin-top: 3px;
          color: #64748b;
          font-size: 10px;
        }

        .remove-button {
          border: 1px solid #fecaca;
          border-radius: 7px;
          padding: 7px 11px;
          background: #fff7f7;
          color: #dc2626;
          cursor: pointer;
          font-size: 11px;
          font-weight: 700;
        }

        .remove-button:hover {
          background: #fee2e2;
        }

        /* Bottom actions */

        .form-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding: 17px 20px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 13px;
          box-shadow: 0 5px 18px rgba(15, 23, 42, 0.05);
        }

        .required-footer {
          color: #64748b;
          font-size: 11px;
        }

        .required-footer span {
          color: #dc2626;
          font-size: 16px;
          font-weight: 900;
        }

        .action-buttons {
          display: flex;
          gap: 10px;
        }

        .action-button {
          min-height: 41px;
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
        }

        .report-button {
          background: #475569;
          color: #ffffff;
        }

        .generate-button {
          background: #111827;
          color: #ffffff;
        }

        .action-button:hover {
          transform: translateY(-1px);
        }

        /* Toast */

        @keyframes toastIn {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .invoice-toast {
          position: fixed;
          right: 22px;
          bottom: 22px;
          z-index: 99999;
          width: 380px;
          max-width: calc(100vw - 44px);
          overflow: hidden;
          border: 1px solid #fecaca;
          border-radius: 14px;
          background: #ffffff;
          box-shadow: 0 18px 45px rgba(15, 23, 42, 0.20);
          animation: toastIn 0.25s ease-out;
        }

        .toast-bar {
          height: 5px;
          background: #dc2626;
        }

        .toast-body {
          padding: 15px;
        }

        .toast-row {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .toast-icon {
          width: 38px;
          height: 38px;
          flex: 0 0 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #fef2f2;
          color: #dc2626;
          font-size: 18px;
          font-weight: 900;
        }

        .toast-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .toast-title {
          margin: 0;
          color: #111827;
          font-size: 14px;
          font-weight: 800;
        }

        .toast-close {
          border: none;
          padding: 0;
          background: transparent;
          color: #94a3b8;
          cursor: pointer;
          font-size: 21px;
          line-height: 1;
        }

        .toast-close:hover {
          color: #dc2626;
        }

        .toast-message {
          margin: 5px 0 8px;
          color: #64748b;
          font-size: 11px;
          line-height: 1.4;
        }

        .toast-field {
          display: inline-block;
          margin: 2px 4px 2px 0;
          padding: 4px 7px;
          border-radius: 6px;
          background: #fff1f2;
          color: #b91c1c;
          font-size: 10px;
          font-weight: 700;
        }

        /* Responsive */

        @media (max-width: 850px) {
          .grid-3,
          .grid-4 {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .invoice-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .invoice-number {
            width: 100%;
          }
        }

        @media (max-width: 600px) {
          .invoice-form-page {
            padding: 15px 10px 30px;
          }

          .form-card {
            padding: 16px;
          }

          .grid-2,
          .grid-3,
          .grid-4 {
            grid-template-columns: 1fr;
          }

          .items-top,
          .form-actions {
            align-items: stretch;
            flex-direction: column;
          }

          .add-item-button,
          .action-buttons {
            width: 100%;
          }

          .action-buttons {
            display: grid;
            grid-template-columns: 1fr 1fr;
          }

          .brand-section {
            align-items: flex-start;
          }

          .logo-box {
            width: 90px;
            height: 55px;
            flex-basis: 90px;
          }

          .page-title {
            font-size: 20px;
          }

          .invoice-toast {
            right: 12px;
            bottom: 12px;
            width: calc(100vw - 24px);
            max-width: none;
          }
        }
      `}</style>

      <div className="invoice-form-page">
        <div className="invoice-container">
          {/* Header */}
          <div className="invoice-header">
            <div className="brand-section">
              <div className="logo-box">
                <img
                  src="https://media.licdn.com/dms/image/v2/D560BAQHVgqzKoB8ryw/company-logo_200_200/B56Zd3AV7RGQAI-/0/1750048268410/arthadisha_consultancy_services_pvt_ltd_logo?e=2147483647&v=beta&t=F2roJj7Pzuh1-YH8DYbmDD_LlOCpfdS46kvdlcFHcOE"
                  alt="Company Logo"
                />
              </div>

              <div>
                <h1 className="page-title">Create Invoice</h1>

                <p className="page-subtitle">
                  Enter the required details to generate your tax invoice
                </p>
              </div>
            </div>

            <div className="invoice-number">
              Invoice No: <strong>{invoice?.invoiceNumber || "—"}</strong>
            </div>
          </div>

          {/* Required notice */}
          <div className="required-notice">
            <span className="notice-star">*</span>
            <span>Fields marked with a red star are required.</span>
          </div>

          {/* Invoice Details */}
          <section className="form-card">
            <h2 className="section-title">Invoice Details</h2>

            <p className="section-description">
              Invoice number and date are generated by the system.
            </p>

            <div className="grid-2">
              <div className="field">
                <label className="field-label">Invoice Number</label>

                <input
                  className="form-input disabled-input"
                  value={invoice?.invoiceNumber || ""}
                  disabled
                  readOnly
                />
              </div>

              <div className="field">
                <label className="field-label">Invoice Date</label>

                <input
                  type="date"
                  className="form-input disabled-input"
                  value={invoice?.date || ""}
                  disabled
                  readOnly
                />
              </div>
            </div>
          </section>

          {/* Customer Details */}
          <section className="form-card">
            <h2 className="section-title">Customer Details</h2>

            <p className="section-description">
              Enter the customer's billing and shipping information.
            </p>

            <div className="field" style={{ marginBottom: 16 }}>
              <RequiredLabel>Customer Name</RequiredLabel>

              <input
                type="text"
                className={fieldClass("customerName")}
                value={invoice?.customerName || ""}
                onChange={(e) =>
                  updateField("customerName", e.target.value)
                }
                placeholder="Enter customer name"
                autoComplete="off"
              />

              {invalidFields.customerName && (
                <div className="input-error-text">
                  Customer name is required.
                </div>
              )}
            </div>

            <div className="field" style={{ marginBottom: 16 }}>
              <RequiredLabel>Customer Address</RequiredLabel>

              <textarea
                className={fieldClass("customerAddress")}
                value={invoice?.customerAddress || ""}
                onChange={(e) =>
                  updateField("customerAddress", e.target.value)
                }
                placeholder="Enter customer address"
              />

              {invalidFields.customerAddress && (
                <div className="input-error-text">
                  Customer address is required.
                </div>
              )}
            </div>

            <div className="grid-3">
              <div className="field">
                <OptionalLabel>Taluka</OptionalLabel>

                <input
                  type="text"
                  className="form-input"
                  value={invoice?.customerTaluka || ""}
                  onChange={(e) =>
                    updateField("customerTaluka", e.target.value)
                  }
                  placeholder="Enter taluka"
                />
              </div>

              <div className="field">
                <OptionalLabel>District</OptionalLabel>

                <input
                  type="text"
                  className="form-input"
                  value={invoice?.customerDistrict || ""}
                  onChange={(e) =>
                    updateField("customerDistrict", e.target.value)
                  }
                  placeholder="Enter district"
                />
              </div>

              <div className="field">
                <OptionalLabel>Ship To</OptionalLabel>

                <input
                  type="text"
                  className="form-input"
                  value={invoice?.shipTo || ""}
                  onChange={(e) =>
                    updateField("shipTo", e.target.value)
                  }
                  placeholder="Enter ship-to address"
                />
              </div>
            </div>
          </section>

          {/* Tax Details */}
          <section className="form-card">
            <h2 className="section-title">Tax Details</h2>

            <p className="section-description">
              GST and company tax information.
            </p>

            <div className="grid-4">
              <div className="field">
                <OptionalLabel>GSTIN / UIN</OptionalLabel>

                <input
                  className="form-input"
                  value={invoice?.gstin || ""}
                  onChange={(e) => updateField("gstin", e.target.value)}
                  placeholder="GSTIN / UIN"
                />
              </div>

              <div className="field">
                <OptionalLabel>PAN</OptionalLabel>

                <input
                  className="form-input"
                  value={invoice?.pan || ""}
                  onChange={(e) => updateField("pan", e.target.value)}
                  placeholder="PAN"
                />
              </div>

              <div className="field">  
                <OptionalLabel>SGST Rate %</OptionalLabel>

                <input
                  type="number"
                  min="0"
                  className="form-input"
                  value={invoice?.sgstRate ?? ""}
                  onChange={(e) => updateField("sgstRate", e.target.value)}
                />
              </div>

              <div className="field">
                <OptionalLabel>CGST Rate %</OptionalLabel>

                <input
                  type="number"
                  min="0"
                  className="form-input"
                  value={invoice?.cgstRate ?? ""}
                  onChange={(e) => updateField("cgstRate", e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Items */}
          <section className="form-card">
            <div className="items-top">
              <div>
                <h2 className="section-title">Invoice Items</h2>

                <p className="section-description">
                  Add products or services included in the invoice.
                </p>
              </div>

              <button
                type="button"
                className="add-item-button"
                onClick={addItem}
              >
                + Add Item
              </button>
            </div>

            {items.length === 0 && (
              <div
                style={{
                  padding: 20,
                  textAlign: "center",
                  color: "#64748b",
                  border: "1px dashed #cbd5e1",
                  borderRadius: 9,
                  fontSize: 12,
                }}
              >
                No items added. Click "Add Item" to add an invoice item.
              </div>
            )}

            {items.map((item, index) => (
              <div className="item-card" key={index}>
                <div className="item-top">
                  <div>
                    <h3 className="item-title">Item {index + 1}</h3>

                    <div className="item-hint">
                      Required: Particular, Quantity and Price
                    </div>
                  </div>

                  {items.length > 1 && (
                    <button
                      type="button"
                      className="remove-button"
                      onClick={() => removeItem(index)}
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid-2">
                  <div className="field">
                    <RequiredLabel>Particular</RequiredLabel>

                    <input
                      className={fieldClass(`item-${index}-description`)}
                      value={item?.description || ""}
                      onChange={(e) =>
                        updateItem(index, "description", e.target.value)
                      }
                      placeholder="Product / Service"
                    />

                    {invalidFields[`item-${index}-description`] && (
                      <div className="input-error-text">
                        Particular is required.
                      </div>
                    )}
                  </div>

                  <div className="field">
                    <OptionalLabel>Description</OptionalLabel>

                    <input
                      className="form-input"
                      value={item?.details || ""}
                      onChange={(e) =>
                        updateItem(index, "details", e.target.value)
                      }
                      placeholder="Additional description"
                    />
                  </div>

                  <div className="field">
                    <RequiredLabel>Quantity</RequiredLabel>

                    <input
                      type="number"
                      min="1"
                      className={fieldClass(`item-${index}-quantity`)}
                      value={item?.quantity ?? ""}
                      onChange={(e) =>
                        updateItem(index, "quantity", e.target.value)
                      }
                      placeholder="Enter quantity"
                    />

                    {invalidFields[`item-${index}-quantity`] && (
                      <div className="input-error-text">
                        Quantity must be greater than 0.
                      </div>
                    )}
                  </div>

                  <div className="field">
                    <RequiredLabel>Price</RequiredLabel>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className={fieldClass(`item-${index}-price`)}
                      value={item?.price ?? ""}
                      onChange={(e) =>
                        updateItem(index, "price", e.target.value)
                      }
                      placeholder="Enter price"
                    />

                    {invalidFields[`item-${index}-price`] && (
                      <div className="input-error-text">Price is required.</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* Bottom Actions */}
          <div className="form-actions">
            <div className="required-footer">
              <span>*</span> Required fields
            </div>

            <div className="action-buttons">
              <button
                type="button"
                className="action-button report-button"
                onClick={onReport}
              >
                📊 Report
              </button>

              <button
                type="button"
                className="action-button generate-button"
                onClick={handleGenerate}
              >
                Generate Invoice →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom-right alert */}
      {toast && (
        <div className="invoice-toast" role="alert" aria-live="assertive">
          <div className="toast-bar" />

          <div className="toast-body">
            <div className="toast-row">
              <div className="toast-icon">!</div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="toast-heading">
                  <h3 className="toast-title">{toast.title}</h3>

                  <button
                    type="button"
                    className="toast-close"
                    onClick={closeToast}
                    aria-label="Close alert"
                  >
                    ×
                  </button>
                </div>

                <p className="toast-message">{toast.message}</p>

                <div>
                  {toast.fields.map((field, index) => (
                    <span className="toast-field" key={`${field}-${index}`}>
                      • {field}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default InvoiceForm;