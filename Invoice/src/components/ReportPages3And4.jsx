import React, { useEffect, useState } from "react";

const getTodayDate = () => {
  const today = new Date();

  const day = String(today.getDate()).padStart(2, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const year = today.getFullYear();

  return `${day}/${month}/${year}`;
};

const ReportPages3And4 = ({
  baseAmount = 0,
  onBack,
  quotationNumber = "",
  quotationDate = getTodayDate(),
  quotationValidity = "30 दिवस",
  customerName = "",
  customerAddress = "",
  invoice = {},
}) => {
  // =====================================================
  // BASE AMOUNT
  // =====================================================

  const amount = Number(baseAmount) || 0;

  const displayQuotationNumber =
    quotationNumber || invoice?.quotationNumber || invoice?.invoiceNumber || "";

  const displayQuotationDate =
    quotationDate || invoice?.quotationDate || invoice?.date || getTodayDate();

  const displayQuotationValidity =
    quotationValidity ||
    invoice?.quotationValidity ||
    invoice?.validity ||
    "30 दिवस";

  const displayCustomerName = customerName || invoice?.customerName || "";

  const displayCustomerAddress =
    customerAddress || invoice?.customerAddress || "";

  // =====================================================
  // REPORT INPUT VALUES
  // These are entered on the same screen as AMC Amount
  // =====================================================

  const [reportQuotationNumber, setReportQuotationNumber] = useState(
    displayQuotationNumber,
  );

  const [reportCustomerName, setReportCustomerName] =
    useState(displayCustomerName);

  const [reportCustomerAddress, setReportCustomerAddress] = useState(
    displayCustomerAddress,
  );

  // Keep the report inputs synced when values are supplied/updated
  // from the parent input screen.
  useEffect(() => {
    setReportQuotationNumber(displayQuotationNumber);
  }, [displayQuotationNumber]);

  useEffect(() => {
    setReportCustomerName(displayCustomerName);
  }, [displayCustomerName]);

  useEffect(() => {
    setReportCustomerAddress(displayCustomerAddress);
  }, [displayCustomerAddress]);

  // =====================================================
  // GST
  // =====================================================

  const [gstMode, setGstMode] = useState("excluded");
  const gstRate = 18;

  // =====================================================
  // AMC
  // =====================================================

  const [amcValue, setAmcValue] = useState(8000);

  // Editable TIP content. Add multiple lines/items here from the input box.
  const [tipText, setTipText] = useState(
    "आपणास माहिती निश्चित असेल की, उत्पादकांमार्फत प्रिंटर अथवा लॅपटॉपच्या किंमती व कॉन्फिगरेशन वेळोवेळी बदलली जातात. वरील तपशील हे साधारण सामान्यतः उपलब्ध असलेले असून या मॉडेलमध्ये बदल होऊ शकतो. आम्ही सदर किंमतीमध्ये उपलब्ध पर्यायांपैकी सर्वोत्तम पर्याय आपणास खात्रीपूर्वक सुचवू",
  );

  // =====================================================
  // GST CALCULATION
  // =====================================================

  let gstAmount = 0;
  let finalAmount = 0;

  if (gstMode === "excluded") {
    // GST amount rounded to the nearest rupee.
    gstAmount = Math.round((amount * gstRate) / 100);

    // Final amount uses the rounded GST amount.
    finalAmount = amount + gstAmount;
  } else {
    // GST is included in the base amount.
    // Round the GST portion to the nearest rupee.
    gstAmount = Math.round(amount - amount / (1 + gstRate / 100));

    finalAmount = amount;
  }

  // =====================================================
  // FORMAT AMOUNT
  // =====================================================

  const formatAmount = (value) => {
    return Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // =====================================================
  // PRINT
  // =====================================================

  const handlePrint = () => {
    /*
     * IMPORTANT:
     * Do not print the React screen directly.
     *
     * Chrome was calculating the screen wrapper + report pages
     * as 6 printable sheets. We now create a separate print
     * document containing ONLY the four .a4-page elements.
     */
    const pages = Array.from(document.querySelectorAll(".a4-page"));

    if (pages.length !== 4) {
      alert(`Expected 4 report pages, but found ${pages.length}.`);
      return;
    }

    const printWindow = window.open("", "_blank", "width=900,height=1200");

    if (!printWindow) {
      alert("Please allow pop-ups to print the report.");
      return;
    }

    const pageHtml = pages.map((page) => page.outerHTML).join("");

    printWindow.document.open();

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Report</title>

          <style>
            @page {
              size: A4 portrait;
              margin: 0;
            }

            * {
              box-sizing: border-box;
            }

            html,
            body {
              margin: 0 !important;
              padding: 0 !important;
              width: 210mm !important;
              background: #fff !important;
            }

            body {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .a4-page {
              display: block !important;

              width: 210mm !important;
              height: 296mm !important;

              min-width: 210mm !important;
              max-width: 210mm !important;

              min-height: 296mm !important;
              max-height: 296mm !important;

              margin: 0 !important;
              padding: 0 !important;

              position: relative !important;

              box-sizing: border-box !important;

              overflow: hidden !important;

              background: #fff !important;

              box-shadow: none !important;

              page-break-before: auto !important;
              page-break-inside: avoid !important;
              page-break-after: always !important;
            }

            .a4-page:last-of-type {
              page-break-after: auto !important;
            }

            /*
             * Prevent content inside a report page from
             * requesting another physical sheet.
             */
            .a4-page * {
              page-break-before: auto !important;
              page-break-after: auto !important;
            }

            .coverPageBorder,
            .quotationPageBorder,
            .pageBorder {
              width: 100% !important;
              height: 100% !important;

              min-width: 0 !important;
              min-height: 0 !important;

              max-width: 100% !important;
              max-height: 100% !important;

              margin: 0 !important;

              box-sizing: border-box !important;

              overflow: hidden !important;
            }

            .coverPageBorder {
              background: #fff0f8 !important;



              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            img {
              max-width: 100% !important;

              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .coverLogoCircle {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
          </style>
        </head>

        <body>
          ${pageHtml}

          <script>
            window.addEventListener("load", function () {
              const images = Array.from(
                document.images
              );

              const waitForImages = images.map((img) => {
                if (img.complete) {
                  return Promise.resolve();
                }

                return new Promise((resolve) => {
                  img.onload = resolve;
                  img.onerror = resolve;
                });
              });

              Promise.all(waitForImages).then(() => {
                setTimeout(() => {
                  window.focus();
                  window.print();
                }, 300);
              });
            });
          </script>
        </body>
      </html>
    `);

    printWindow.document.close();

    /*
     * Close the temporary print window after printing.
     */
    printWindow.onafterprint = () => {
      printWindow.close();
    };
  };

  return (
    <div style={styles.screen}>
      {/* =================================================
          BUTTONS
          ================================================= */}

      <div className="report-controls">
        <button
          onClick={onBack}
          style={{
            ...styles.button,
            ...styles.backButton,
          }}
        >
          ← Back
        </button>

        <button
          onClick={handlePrint}
          style={{
            ...styles.button,
            ...styles.printButton,
          }}
        >
          🖨 Print Report
        </button>
      </div>

      {/* =================================================
          REPORT INPUT SETTINGS
          ================================================= */}

      <div className="report-input" style={styles.inputPanel}>
        <h2 style={styles.inputTitle}>Report Details</h2>

        {/* BASE AMOUNT */}

        <div style={styles.inputRow}>
          <label style={styles.label}>Base Amount</label>

          <div style={styles.readOnlyAmount}>₹ {formatAmount(amount)}</div>
        </div>

        {/* GST MODE */}

        <div style={styles.inputRow}>
          <label style={styles.label}>GST</label>

          <select
            value={gstMode}
            onChange={(e) => setGstMode(e.target.value)}
            style={styles.input}
          >
            <option value="excluded">GST Excluded</option>

            <option value="included">GST Included</option>
          </select>
        </div>

        {/* GST RATE */}

        <div style={styles.inputRow}>
          <label style={styles.label}>GST Rate (%)</label>

          <input
            type="text"
            value={`${gstRate}%`}
            readOnly
            style={{
              ...styles.input,
              background: "#f3f4f6",
            }}
          />
        </div>

        {/* DATE */}

        <div style={styles.inputRow}>
          <label style={styles.label}>दिनांक</label>

          <input
            type="text"
            value={displayQuotationDate}
            readOnly
            style={{
              ...styles.input,
              background: "#f3f4f6",
            }}
          />
        </div>

        {/* KRAMANKA / QUOTATION NUMBER */}

        <div style={styles.inputRow}>
          <label style={styles.label}>क्रमांक</label>

          <input
            type="text"
            value={reportQuotationNumber}
            onChange={(e) => setReportQuotationNumber(e.target.value)}
            placeholder="उदा. Q2120"
            style={styles.input}
          />
        </div>

        {/* CUSTOMER / PRATI NAME */}

        <div style={styles.inputRow}>
          <label style={styles.label}>प्रति</label>

          <input
            type="text"
            value={reportCustomerName}
            onChange={(e) => setReportCustomerName(e.target.value)}
            placeholder="Customer / Society Name"
            style={styles.input}
          />
        </div>

        {/* ADDRESS */}

        <div style={styles.inputRow}>
          <label style={styles.label}>पत्ता</label>

          <textarea
            value={reportCustomerAddress}
            onChange={(e) => setReportCustomerAddress(e.target.value)}
            placeholder="Customer / Society Address"
            rows={3}
            style={{
              ...styles.input,
              resize: "vertical",
              fontFamily: "inherit",
            }}
          />
        </div>

        {/* TIP */}

        <div style={{ ...styles.inputRow, alignItems: "flex-start" }}>
          <label style={styles.label}>टीप</label>

          <textarea
            value={tipText}
            onChange={(e) => setTipText(e.target.value)}
            placeholder="टीप मध्ये अतिरिक्त माहिती लिहा. प्रत्येक नवीन मुद्दा नवीन ओळीत लिहू शकता."
            rows={6}
            style={{
              ...styles.input,
              width: "450px",
              resize: "vertical",
              fontFamily: "inherit",
              lineHeight: "1.6",
            }}
          />
        </div>

        {/* AMC */}

        <div style={styles.inputRow}>
          <label style={styles.label}>AMC Amount</label>

          <input
            type="number"
            value={amcValue}
            onChange={(e) => setAmcValue(e.target.value)}
            style={styles.input}
          />
        </div>
      </div>

      {/* =================================================
          PAGE 1 - REPORT COVER
          ================================================= */}

      <div className="a4-page report-cover-page">
        <div style={styles.coverPageBorder}>
          {/* TOP WATERCOLOUR BRUSH */}

          {/* LOGO - ROUND PINK SPACE */}
          <div style={styles.coverLogoArea}>
            <div style={styles.coverLogoCircle}>
              <img
                src="https://acspl.co/images/Logo500.png"
                alt="Arthadisha Logo"
                style={styles.coverLogo}
              />
            </div>

            <div style={styles.coverBrandName}>अर्थदिशा</div>

            <a
              href="https://gosans.in/arthasolutions"
              style={styles.coverWebsite}
            >
              https://gosans.in/arthasolutions
            </a>
          </div>

          {/* CUSTOMER DETAILS */}
          <div style={styles.coverCustomerBlock}>
            <div style={styles.coverSmallLabel}>प्रति,</div>

            <div style={styles.coverCustomerName}>{reportCustomerName}</div>

            <div style={styles.coverAddressLabel}>Address :</div>

            <div style={styles.coverAddress}>{reportCustomerAddress}</div>
          </div>

          <div style={styles.coverFooter}>
            <span>Disha Systems</span>
            <span>Page 1</span>
          </div>
        </div>
      </div>

      {/* =================================================
          PAGE 2 - QUOTATION
          ================================================= */}

      <div className="a4-page quotation-page">
        <div style={styles.quotationPageBorder}>
          <div style={styles.quotationHeader}>
            <div style={styles.quotationHeaderLeft}>
              <div style={styles.quotationTitle}>QUOTATION</div>

              <div style={styles.quotationMeta}>
                <div>
                  <strong>क्रमांक :</strong>{" "}
                  <strong>{reportQuotationNumber}</strong>
                </div>

                <div>
                  <strong>दिनांक :</strong>{" "}
                  <strong>{displayQuotationDate}</strong>
                </div>

                <div>
                  <strong>वैधता :</strong> {displayQuotationValidity}
                </div>
              </div>
            </div>

            <div style={styles.quotationLogoContainer}>
              <img
                src="https://acspl.co/images/Logo500.png"
                alt="Arthadisha Logo"
                style={styles.quotationLogo}
              />
            </div>
          </div>

          <div style={styles.quotationCustomerBox}>
            <div style={styles.quotationCustomerName}>{reportCustomerName}</div>

            <div style={styles.quotationCustomerAddress}>
              <strong>पत्ता:</strong> {reportCustomerAddress}
            </div>
          </div>

          <section style={styles.quotationSection}>
            <div style={styles.quotationSectionTitle}>संदर्भ</div>

            <p style={styles.quotationTex}>
              दिनांक {displayQuotationDate} रोजी मा. सचिव / संचालक यांच्याशी
              संपर्क व संवाद.
            </p>
          </section>

          <section style={styles.quotationSection}>
            <div style={styles.quotationSectionTitle}>कामाचे स्वरूप</div>

            <p style={styles.quotationText}>
              सदर पतसंस्था / सोसायटीस संगणक प्रणाली (Software) परविणे , आवश्यक
              हार्डवेअर परविणे , वापरकर्त्यांना प्रशिक्षण देणे, वेळोवेळी सेवा व
              सहाय्यता परविणे व प्राथमिक डेटाएन्ट्री (प्रारंभीची शिल्लक) व तत्सम
              वैकल्पिक सेवा पुरवणे.
            </p>
          </section>

          <section style={styles.quotationSection}>
            <div style={styles.quotationSectionTitle}>हस्तांतरण कालावधी </div>

            <p style={styles.quotationTe}>१५ दिवस</p>


            <p style={styles.quotationText}>
              * संस्थेने संपूर्ण दप्तर व इतर आवश्यक माहिती उपलब्ध करून दिले असे
              विचारात घेऊन अंदाजित कामकाजाचे दिवस.
            </p>
          </section>

          <div style={styles.pageFooter}>
            <span>Disha Systems</span>

            <span>Page 2</span>
          </div>
        </div>
      </div>

      {/* =================================================
          PAGE 3
          ================================================= */}

      <div className="a4-page">
        <div style={styles.pageBorder}>
          <div>
            {/* TOP SPACE */}

            <div style={styles.page3TopSpace} />

            {/* =================================================
                HAMI
                ================================================= */}

            <div style={styles.hamiSection}>
              <div style={styles.hamiTitle}>हमी</div>

              <p style={styles.hamiText}>
                अर्थदिशा वापरकर्त्याच्या संपूर्ण समाधानाची आम्ही काळजी घेतो.
                आम्ही ग्राहक स्वीकारल्यानंतर ६० दिवसांच्या कालावधीसाठी कराराच्या
                संगणक प्रणालीसाठी, पूर्ण रकमेसाठी या अर्जाची हमी देऊ. इतर
                कोणतीही हमी लागू, व्यक्त किंवा निहित नाहीत.
              </p>
            </div>

            {/* =================================================
                SERVICE HEADING
                ================================================= */}

            <div style={styles.serviceHeading}>सेवा शुल्क व इतर किंमत</div>

            {/* Decorative divider inspired by the reference image */}
            <div style={styles.decorativeBand}>
              <div style={styles.bandGlow}></div>
              <div style={styles.bandCircle}></div>
            </div>

            {/* =================================================
                HEAD OFFICE + LOGO + BASE AMOUNT
                ================================================= */}

            <div style={styles.serviceRow}>
              {/* HEAD OFFICE DETAILS */}

              <div style={styles.serviceDetails}>
                <div style={styles.serviceTitle}>हेड ऑफिस</div>

                <div style={styles.serviceText}>स्वयंचलन संगणक प्रणाली</div>

                <div
                  style={{
                    ...styles.serviceText,
                    fontWeight: "600",
                  }}
                >
                  With Member Application
                </div>

                <div style={styles.serviceText}>(SaaS तंत्रज्ञानावर आधारित)</div>

                <div
                  style={{       
                    ...styles.serviceText,
                    marginTop: "10px",
                  }}
                >
                  arthadisha.com/pacs
                </div>
              </div>

              {/* ARTHADISHA LOGO */}

              <div style={styles.logoContainer}>
                <img
                  src="https://acspl.co/images/Logo500.png"
                  alt="Arthadisha Logo"
                  style={styles.logo}
                />
              </div>

              {/* BASE AMOUNT */}

              <div style={styles.amount}>₹ {formatAmount(amount)}/-</div>
            </div>

            {/* =================================================
                GST
                ================================================= */}

            <div style={styles.lineRow}>
              <div style={styles.lineLabel}>
                + G.S.T. (
                {gstMode === "included"
                  ? "वस्तू आणि सेवा कर समाविष्ट"
                  : "वस्तू आणि सेवा कर"}
                ) {gstRate}%
              </div>

              <div style={styles.lineAmount}>₹ {formatAmount(gstAmount)}/-</div>
            </div>

            {/* =================================================
                FINAL AMOUNT
                ================================================= */}

            <div style={styles.lineRow}>
              <div
                style={{
                  ...styles.lineLabel,
                  fontWeight: "700",
                  fontSize: "20px",
                }}
              >
                (सर्व करांसहित)&nbsp;&nbsp; एकूण
              </div>

              <div
                style={{
                  ...styles.lineAmount,
                  fontWeight: "700",
                  fontSize: "20px",
                }}
              > 
                ₹ {formatAmount(finalAmount)}/-
              </div>
            </div>

            {/* =================================================
                EXTRA SERVICE
                ================================================= */}

            <div
              style={{
                ...styles.lineRow,
                paddingTop: "14px",
                paddingBottom: "14px",
              }}
            >
              <div
                style={{
                  ...styles.lineLabel,
                  width: "100%",
                  textAlign: "center",
                  fontWeight: "600",
                  fontSize: "18px",
                  color: "#1a8cce",
                }}
              >
                इतर अतिरिक्त सुविधा
              </div>
            </div>

            {/* =================================================
                TIP
                ================================================= */}

            <div style={styles.tipSection}>
              <div style={styles.tipTitle}>टीप</div>

              <p
                style={{
                  ...styles.marathiText,
                  whiteSpace: "pre-line",
                }}
              >
                {tipText}
              </p>
            </div>
          </div>

          {/* DECORATIVE BOTTOM BAND */}

          <div style={styles.bottomDecorativeBand}>
            <div style={styles.bottomBandGlow}></div>
            <div style={styles.bottomBandCircle}></div>
          </div>

          {/* PAGE 3 FOOTER */}

          <div style={styles.pageFooter}>
            <span>Disha Systems</span>

            <span>Page 3</span>
          </div>
        </div>
      </div>

      {/* =================================================
          PAGE 4
          ================================================= */}

      <div className="a4-page">
        <div style={styles.pageBorder}>
          <div>
            {/* =================================================
                AMC
                ================================================= */}

            <section style={styles.section}>
              <h2 style={styles.sectionHeading}>वार्षिक देखभाल करार (AMC)</h2>

              <h3 style={styles.subHeading}>वार्षिक सदस्यता व देखभाल</h3>

              <p style={styles.marathiText}>
                कराराच्या कालावधीसाठी सर्वसमावेशक, कराराच्या कालावधीनंतर रु.{" "}
                <strong>{formatAmount(amcValue)}</strong> किंवा AMC खर्च
                स्वतंत्रपणे नमूद केलेला असल्यास त्यानुसार.
              </p>
            </section>

            {/* =================================================
                PURCHASE ORDER
                ================================================= */}

            <section style={styles.section}>
              <h3 style={styles.subHeadin}>खरेदी ऑर्डर</h3>

              <p style={styles.marathiText}>
                काम सुरू करण्यासाठी संस्थेचे परवानगी पत्र व ठरलेली रक्कम (१००%
                आगाऊ) आवश्यक आहे.
              </p>
            </section>

            {/* =================================================
                BANK DETAILS
                ================================================= */}

            <section style={styles.section}>
              <p style={styles.marathiText}>
                रक्कमेचा भरणा आपण खालील खात्यात करावा.
              </p>

              <div style={styles.detailsBlock}>
                <div style={styles.contactRow}>
                  <span style={styles.contactLabel}>खात्याचे नाव</span>

                  <span style={styles.contactColon}>:</span>

                  <strong style={styles.contactValue}>
                    दिशा सिस्टिम्स (Disha Systems)
                  </strong>
                </div>

                <div style={styles.contactRow}>
                  <span style={styles.contactLabel}>खाते क्रमांक</span>

                  <span style={styles.contactColon}>:</span>

                  <strong style={styles.contactValue}>50200001208869</strong>
                </div>

                <div style={styles.contactRow}>
                  <span style={styles.contactLabel}>IFSC क्रमांक</span>

                  <span style={styles.contactColon}>:</span>

                  <strong style={styles.contactValue}>HDFC0003003</strong>
                </div>
              </div>
            </section>

            {/* =================================================
                PAN / GST
                ================================================= */}

            <section style={styles.section}>
              <h3 style={styles.subHeadin}>
                पॅन (PAN) व वस्तू आणि सेवा कर (GST) क्रमांक
              </h3>

              <div style={styles.panGstinBlock}>
                <div style={styles.contactRow}>
                  <span style={styles.contactLabel}>PAN</span>

                  <span style={styles.contactColon}>:</span>

                  <strong style={styles.contactValue}>AAIFD1041N</strong>
                </div>

                <div style={styles.contactRow}>
                  <span style={styles.contactLabel}>GSTIN</span>

                  <span style={styles.contactColon}>:</span>

                  <strong style={styles.contactValue}>27AAIFD1041N1ZF</strong>
                </div>
              </div>
            </section>

            {/* =================================================
                CONTACT
                ================================================= */}

            <section
              style={{
                ...styles.section,
                marginTop: "25px",
              }}
            >
              <p style={styles.marathiText}>
                या कोटेशन संदर्भात आपणास काही शंका अथवा अधिक माहिती हवी असल्यास
                कृपया खालील क्रमांकावर संपर्क करावा.
              </p>

              <div style={styles.contactBlock}>
                <div style={styles.contactRow}>
                  <span style={styles.contactLabel}>दूरध्वनी</span>

                  <span style={styles.contactColon}>:</span>

                  <strong style={styles.contactValue}>
                    9822556809, 8600636863
                  </strong>
                </div>

                <div style={styles.contactRow}>
                  <span style={styles.contactLabel}>व्हाट्सऐप</span>

                  <span style={styles.contactColon}>:</span>

                  <strong style={styles.contactValue}>7038384333</strong>
                </div>

                <div style={styles.contactRow}>
                  <span style={styles.contactLabel}>ई-मेल</span>

                  <span style={styles.contactColon}>:</span>

                  <strong style={styles.contactValue}>
                    sales@arthadisha.com
                  </strong>
                </div>
              </div>
            </section>

            {/* =================================================
                CLOSING
                ================================================= */}

            <section style={styles.closing}>
              <p style={styles.marathiText}>
                आपल्याशी जोडले जाण्यास अर्थदिशा परिवार उत्साही आहे. आपण आपल्या
                सेवेची संधी आमच्यास दयावी ही नम्र विनंती.
              </p>

              <p style={styles.marathiText}>
                आपण वेळ देऊन हा प्रस्ताव वाचल्याबद्दल धन्यवाद!
              </p>

              <div style={styles.partner}>
                आपले तंत्रज्ञान भागीदार
                <br />
                <strong>टीम अर्थदिशा</strong>
              </div>

              {/* PRAYER LOGO */}

              <div style={styles.prayer}>
                <img
                  src="https://www.pngmart.com/files/21/Prayer-Hands-PNG-Clipart.png"
                  alt="Prayer"
                  style={styles.prayerLogo}
                />
              </div>
            </section>
          </div>

          {/* DECORATIVE BOTTOM BAND */}

          <div style={styles.bottomDecorativeBand}>
            <div style={styles.bottomBandGlow}></div>
            <div style={styles.bottomBandCircle}></div>
          </div>

          {/* PAGE 4 FOOTER */}

          <div style={styles.pageFooter}>
            <span>Disha Systems</span>

            <span>Page 4</span>
          </div>
        </div>
      </div>

      {/* =================================================
          PRINT CSS
          ================================================= */}

      <style>
        {`
          * {
            box-sizing: border-box;
          }

          html,
          body {
            margin: 0;
            padding: 0;
          }

          body {
            background: #e5e7eb;
          }

          .a4-page {
            width: 210mm;
            height: 297mm;
            margin: 20px auto;
            padding: 0;
            box-sizing: border-box;
            background: #fff;
            overflow: hidden;
            position: relative;
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          }

          .report-controls {
            width: 210mm;
            margin: 20px auto;
            display: flex;
            justify-content: space-between;
          }

          .report-input {
            width: 210mm;
            margin: 0 auto 20px auto;
          }

          @media print {

            /*
             * Chrome print preview uses the @page size.
             * Keep the CSS page slightly below 297mm so
             * rounding cannot push a page onto the next sheet.
             */
            @page {
              size: A4 portrait;
              margin: 0;
            }

            html,
            body {
              width: 210mm !important;
              min-width: 210mm !important;
              max-width: 210mm !important;
              margin: 0 !important;
              padding: 0 !important;
              background: #fff !important;
            }

            body {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .report-controls,
            .report-input {
              display: none !important;
            }

            /*
             * IMPORTANT:
             * The outer React wrapper must NOT have its screen
             * min-height/padding during printing. Otherwise Chrome
             * can print the wrapper's remaining height as extra sheets.
             */
            .screen {
              width: 210mm !important;
              min-height: 0 !important;
              height: auto !important;
              margin: 0 !important;
              padding: 0 !important;
              background: #fff !important;
              overflow: visible !important;
            }

            /*
             * FOUR pages only.
             * 296mm gives Chrome a small safety allowance
             * against A4/mm rounding and printer margins.
             */
            .a4-page {
              display: block !important;

              width: 210mm !important;
              height: 296mm !important;

              min-width: 210mm !important;
              max-width: 210mm !important;

              min-height: 296mm !important;
              max-height: 296mm !important;

              margin: 0 !important;
              padding: 0 !important;

              position: relative !important;
              float: none !important;
              box-sizing: border-box !important;

              overflow: hidden !important;

              background: #fff !important;
              box-shadow: none !important;

              page-break-before: auto !important;
              page-break-inside: avoid !important;
              page-break-after: always !important;
            }

            /*
             * Page 4 is the last .a4-page.
             * Do not create a fifth sheet.
             */
            .a4-page:last-of-type {
              page-break-after: auto !important;
              margin-bottom: 0 !important;
            }

            /*
             * Do not reserve any print height after the report.
             */
            .screen::after {
              display: none !important;
              content: none !important;
            }

            /*
             * Never allow any child element to create
             * another physical print page.
             */
            .a4-page * {
              page-break-before: auto !important;
              page-break-after: auto !important;
              page-break-inside: auto !important;
            }

            .coverPageBorder,
            .quotationPageBorder,
            .pageBorder {
              width: 100% !important;
              height: 100% !important;
              min-width: 0 !important;
              max-width: 100% !important;
              min-height: 0 !important;
              max-height: 100% !important;
              margin: 0 !important;
              box-sizing: border-box !important;
              overflow: hidden !important;
            }

            .coverPageBorder {
              background: #fff0f8 !important;

              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .a4-page img {
              max-width: 100% !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .coverLogoCircle {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
          }
        `}
      </style>
    </div>
  );
};

/* =========================================================
   INLINE STYLES
   ========================================================= */

const styles = {
  screen: {
    minHeight: "100vh",

    background: "#e5e7eb",

    padding: "20px 0",

    fontFamily: "'Noto Sans Devanagari', Arial, sans-serif",

    color: "#222",
  },

  /* =====================================================
     BUTTONS
     ===================================================== */

  button: {
    padding: "12px 25px",

    borderRadius: "6px",

    cursor: "pointer",

    fontSize: "15px",

    fontWeight: "600",
  },

  backButton: {
    background: "#fff",

    color: "#222",

    border: "1px solid #aaa",
  },

  printButton: {
    background: "#222",

    color: "#fff",

    border: "none",
  },

  /* =====================================================
     INPUT PANEL
     ===================================================== */

  inputPanel: {
    background: "#fff",

    border: "1px solid #ddd",

    borderRadius: "8px",

    padding: "22px",
  },

  inputTitle: {
    marginTop: 0,

    marginBottom: "22px",

    fontSize: "21px",

    fontWeight: "700",
  },

  inputRow: {
    display: "flex",

    alignItems: "center",

    gap: "20px",

    marginBottom: "14px",
  },

  label: {
    width: "150px",

    fontSize: "15px",

    fontWeight: "600",
  },

  input: {
    width: "250px",

    padding: "10px",

    border: "1px solid #bbb",

    borderRadius: "5px",

    fontSize: "15px",
  },

  textarea: {
    width: "250px",

    padding: "10px",

    border: "1px solid #bbb",

    borderRadius: "5px",

    fontSize: "15px",

    fontFamily: "inherit",

    boxSizing: "border-box",
  },
  panGstinBlock: {
    marginTop: "8px",
    width: "100%",
    fontSize: "15px",
    lineHeight: "1.8",
  },

  panGstinRow: {
    display: "grid",
    gridTemplateColumns: "70px 15px 1fr",
    alignItems: "center",
    width: "100%",
    minHeight: "30px",
    whiteSpace: "nowrap",
  },

  panGstinLabel: {
    whiteSpace: "nowrap",
    textAlign: "left",
  },

  panGstinColon: {
    textAlign: "center",
    whiteSpace: "nowrap",
  },

  panGstinValue: {
    whiteSpace: "nowrap",
    textAlign: "left",
  },

  readOnlyAmount: {
    width: "250px",

    padding: "10px",

    background: "#f3f4f6",

    border: "1px solid #bbb",

    borderRadius: "5px",

    fontSize: "15px",

    fontWeight: "600",

    color: "#374151",
  },

  /* =====================================================
     A4 PAGE
     ===================================================== */

  pageBorder: {
    height: "100%",

    boxSizing: "border-box",

    padding: "13mm 12mm 12mm 12mm",

    display: "flex",

    flexDirection: "column",

    position: "relative",
  },

  /* =====================================================
     PAGE 1 - REPORT COVER
     ===================================================== */

  coverPageBorder: {
    width: "100%",
    height: "100%",
    boxSizing: "border-box",
    position: "relative",
    overflow: "hidden",

    /* Pink first-page background */
    background: "#ffffff",

    /* Professional outer border */
    border: "0.5px solid #e9e6e9",

    display: "flex",
    flexDirection: "column",
  },

  coverBrush: {
    position: "absolute",
    top: "0",
    right: "0",
    width: "78%",
    height: "78px",
    overflow: "hidden",
    background:
      "linear-gradient(180deg, #771174 0%, #8d2788 48%, #7c267c 100%)",
    clipPath:
      "polygon(0 4%, 8% 0, 100% 0, 100% 58%, 90% 59%, 80% 61%, 69% 58%, 59% 64%, 49% 60%, 38% 68%, 27% 61%, 17% 75%, 9% 72%, 5% 96%, 2% 66%)",
    opacity: 0.92,
  },

  coverBrushLight: {
    position: "absolute",
    top: "0",
    left: "0",
    width: "100%",
    height: "55%",
    background:
      "linear-gradient(90deg, rgba(255,255,255,0.18), rgba(255,255,255,0.04) 35%, rgba(255,255,255,0.18) 70%, transparent)",
    transform: "skewX(-8deg)",
  },

  coverBrushDark: {
    position: "absolute",
    bottom: "0",
    left: "7%",
    width: "75%",
    height: "30px",
    background: "linear-gradient(180deg, transparent, rgba(91,25,91,0.55))",
    transform: "rotate(-2deg)",
    opacity: 0.7,
  },

  coverLogoArea: {
    position: "relative",
    zIndex: 2,
    marginTop: "40mm",
    width: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },

  coverLogoCircle: {
    width: "145px",
    height: "145px",
    borderRadius: "50%",
    background: "#d99ad8",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    boxShadow: "0 2px 8px rgba(126, 38, 126, 0.18)",
  },

  coverLogo: {
    width: "125px",
    height: "125px",
    objectFit: "contain",
    display: "block",
  },

  coverBrandName: {
    marginTop: "14px",
    fontSize: "30px",
    lineHeight: "1.25",
    fontWeight: "800",
    color: "#8b238b",
    letterSpacing: "0.5px",
  },

  coverWebsite: {
    marginTop: "16px",
    fontSize: "13px",
    color: "#243b8f",
    textDecoration: "underline",
    fontFamily: "Arial, sans-serif",
  },

  coverCustomerBlock: {
    position: "relative",
    zIndex: 2,
    marginTop: "45mm",
    marginLeft: "8mm",
    width: "calc(100% - 16mm)",
    fontSize: "18px",
    lineHeight: "1.9",
  },

  coverSmallLabel: {
    fontSize: "17px",
    marginBottom: "6px",
  },

  coverCustomerName: {
    fontSize: "19px",
    lineHeight: "1.8",
    fontWeight: "700",
    maxWidth: "100%",
  },

  coverAddressLabel: {
    marginTop: "20px",
    fontSize: "17px",
  },

  coverAddress: {
    fontSize: "18px",
    lineHeight: "1.8",
    marginTop: "1px",
  },

  coverFooter: {
    position: "absolute",
    bottom: "8mm",
    left: "8mm",
    right: "8mm",
    display: "flex",
    justifyContent: "space-between",
    fontSize: "10px",
    color: "#777",
  },

  /* =====================================================
     PAGE 2 - QUOTATION
     ===================================================== */

  quotationPageBorder: {
    height: "100%",
    minHeight: 0,
    width: "100%",
    boxSizing: "border-box",
    padding: "13mm 14mm 11mm 14mm",
    display: "flex",
    flexDirection: "column",
    position: "relative",
    overflow: "hidden",
  },

  quotationHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    width: "100%",
  },

  quotationHeaderLeft: {
    flex: 1,
    minWidth: 0,
  },

  quotationTitle: {
    fontFamily: "Arial, sans-serif",
    fontSize: "31px",
    lineHeight: "1.1",
    letterSpacing: "5px",
    fontWeight: "800",
    color: "#7d167f",
    marginBottom: "20px",
  },

  quotationMeta: {
    fontSize: "16px",
    lineHeight: "1.9",
    color: "#222",
  },

  quotationLogoContainer: {
    width: "200px",
    height: "100px",
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "flex-start",
    overflow: "hidden",
  },

  quotationLogo: {
    width: "200px",
    height: "100px",
    objectFit: "contain",
    display: "block",
  },

  quotationCustomerBox: {
    marginTop: "16mm",
    width: "100%",
    minHeight: "95px",
    boxSizing: "border-box",
    background: "#eeeeee",
    padding: "13px 12px",
  },

  quotationCustomerName: {
    fontSize: "18px",
    lineHeight: "1.7",
    fontWeight: "700",
    marginBottom: "5px",
  },

  quotationCustomerAddress: {
    fontSize: "16px",
    lineHeight: "1.7",
  },

  quotationSection: {
    marginTop: "58px",
  },

  quotationSectionTitle: {
    fontSize: "17px",
    lineHeight: "1.5",
    fontWeight: "800",
    color: "#9c2b9d",
    marginBottom: "10px",
  },

  quotationText: {
    fontSize: "14px",
    lineHeight: "1.9",
    margin: 0,
    textAlign: "left",
  },
  quotationTe: {
    fontSize: "16px",
    lineHeight: "1.9",
    margin: 0,
    textAlign: "left",
    fontWeight: "600",
  },
  quotationTex: {
    fontSize: "14px",
    lineHeight: "1.9",
    margin: 0,
    textAlign: "left",
    fontWeight: "300",
  },

  /* =====================================================
     PAGE 3
     ===================================================== */

  page3TopSpace: {
    height: "2px",
  },

  /* =====================================================
     HAMI
     ===================================================== */

  hamiSection: {
    marginBottom: "35px",
  },

  hamiTitle: {
    fontSize: "14px",

    fontWeight: "700",

    marginBottom: "12px",
    color: "#7d167f",
  },

  hamiText: {
    fontSize: "14px",

    lineHeight: "1.85",

    margin: 0,

    textAlign: "left",

    maxWidth: "100%",
    fontWeight: "400",
  },

  /* =====================================================
     SERVICE HEADING + DECORATIVE PURPLE DIVIDER
     ===================================================== */

  serviceHeading: {
    fontSize: "18px",

    fontWeight: "700",

    color: "#7d167f",

    marginTop: "8px",

    marginBottom: "16px",

    paddingLeft: "2px",

    lineHeight: "1.4",

    letterSpacing: "0.2px",
  },

  decorativeBand: {
    position: "relative",

    width: "100%",

    height: "34px",

    marginBottom: "22px",

    overflow: "hidden",

    background:
      "linear-gradient(100deg, #6f168f 0%, #a21caf 28%, #c026d3 52%, #8b2ca8 75%, #d8b4fe 100%)",

    borderRadius: "1px",

    boxShadow: "0 1px 2px rgba(80, 20, 100, 0.12)",
  },

  bandGlow: {
    position: "absolute",

    left: "-5%",

    top: "-70%",

    width: "72%",

    height: "180%",

    transform: "rotate(-7deg)",

    background:
      "linear-gradient(135deg, transparent 28%, rgba(255,255,255,0.30) 30%, rgba(255,255,255,0.12) 48%, transparent 50%)",

    opacity: 0.9,
  },

  bandCircle: {
    position: "absolute",

    right: "12%",

    top: "-28px",

    width: "95px",

    height: "95px",

    borderRadius: "50%",

    border: "2px solid rgba(255,255,255,0.18)",

    boxShadow:
      "0 0 0 12px rgba(255,255,255,0.06), 0 0 0 25px rgba(255,255,255,0.04)",

    opacity: 0.9,
  },

  /* =====================================================
     SERVICE ROW
     ===================================================== */

  serviceRow: {
    position: "relative",

    display: "flex",

    alignItems: "flex-start",

    minHeight: "125px",

    paddingBottom: "18px",

    borderBottom: "1px solid #999",
  },

  serviceDetails: {
    width: "55%",

    minWidth: 0,
  },

  serviceTitle: {
    fontSize: "21px",

    fontWeight: "700",

    marginBottom: "9px",
  },

  serviceText: {
    fontSize: "17px",

    lineHeight: "1.75",
  },

  /* =====================================================
     ARTHADISHA LOGO
     ===================================================== */

  logoContainer: {
    position: "absolute",

    top: "-10px",

    right: "5px",

    width: "80px",

    height: "80px",

    display: "flex",

    justifyContent: "center",

    alignItems: "center",
  },

  logo: {
    width: "160px",

    height: "75px",

    objectFit: "contain",

    display: "block",
  },

  /* =====================================================
     BASE AMOUNT
     ===================================================== */

  amount: {
    position: "absolute",

    top: "105px",

    right: "0",

    fontSize: "19px",

    fontWeight: "600",

    whiteSpace: "nowrap",

    textAlign: "right",
    color: "#aa1212",
  },

  /* =====================================================
     GST / TOTAL ROW
     ===================================================== */

  lineRow: {
    display: "flex",

    justifyContent: "flex-end",

    alignItems: "center",

    minHeight: "52px",

    borderBottom: "1px solid #999",
  },

  lineLabel: {
    flex: 1,

    textAlign: "right",

    paddingRight: "35px",

    fontSize: "18px",

    overflowWrap: "anywhere",

    fontWeight: "bold",
  },

  lineAmount: {
    width: "165px",

    textAlign: "right",

    fontSize: "18px",

    whiteSpace: "nowrap",
    color: "#a31e1e",
    fontWeight: "bold",
  },

  /* =====================================================
     TIP
     ===================================================== */

  tipSection: {
    marginTop: "48px",
  },

  tipTitle: {
    fontSize: "14px",

    fontWeight: "700",

    marginBottom: "12px",
  },

  marathiText: {
    fontSize: "14px",

    lineHeight: "1.9",

    margin: "7px 0",

    textAlign: "left",
    fontWeight: "400",
  },

  /* =====================================================
     DECORATIVE BOTTOM BAND
     ===================================================== */

  bottomDecorativeBand: {
    position: "relative",

    width: "100%",

    height: "24px",

    marginTop: "auto",

    marginBottom: "7px",

    overflow: "hidden",

    background:
      "linear-gradient(100deg, #6f168f 0%, #a21caf 28%, #c026d3 52%, #8b2ca8 75%, #d8b4fe 100%)",

    borderRadius: "1px",
  },

  bottomBandGlow: {
    position: "absolute",

    left: "-4%",

    top: "-90%",

    width: "65%",

    height: "220%",

    transform: "rotate(-7deg)",

    background:
      "linear-gradient(135deg, transparent 25%, rgba(255,255,255,0.25) 28%, rgba(255,255,255,0.08) 48%, transparent 51%)",
  },

  bottomBandCircle: {
    position: "absolute",

    right: "10%",

    top: "-30px",

    width: "80px",

    height: "80px",

    borderRadius: "50%",

    border: "2px solid rgba(255,255,255,0.16)",

    boxShadow: "0 0 0 10px rgba(255,255,255,0.05)",

    opacity: 0.9,
  },

  /* =====================================================
     FOOTER
     ===================================================== */

  pageFooter: {
    marginTop: "auto",

    paddingTop: "12px",

    borderTop: "1px solid #aaa",

    display: "flex",

    justifyContent: "space-between",

    fontSize: "12px",

    color: "#555",
  },

  /* =====================================================
     PAGE 4
     ===================================================== */

  section: {
    marginBottom: "20px",
  },

  sectionHeading: {
    fontSize: "14px",

    margin: "0 0 10px 0",

    fontWeight: "700",
    color: "#7d167f",
  },

  subHeading: {
    fontSize: "14px",

    margin: "5px 0",

    fontWeight: "700",
    color: "#140a14",
  },
  subHeadin: {
    fontSize: "14px",

    margin: "5px 0",

    fontWeight: "700",
    color: "#7d167f",
  },

  detailsBlock: {
    marginTop: "8px",

    fontSize: "15px",

    lineHeight: "1.65",
  },

  detailRow: {
    display: "flex",

    gap: "80px",

    lineHeight: "1.7",
    alignItems: "center",
  },

  contactBlock: {
    marginTop: "10px",

    fontSize: "15px",

    lineHeight: "1.8",

    width: "100%",
  },

  contactRow: {
    display: "grid",

    gridTemplateColumns: "105px 15px 1fr",

    alignItems: "center",

    width: "100%",

    minHeight: "30px",

    whiteSpace: "nowrap",
  },

  contactLabel: {
    whiteSpace: "nowrap",

    textAlign: "left",
  },

  contactColon: {
    textAlign: "center",

    whiteSpace: "nowrap",
  },

  contactValue: {
    whiteSpace: "nowrap",

    textAlign: "left",

    overflow: "hidden",

    textOverflow: "clip",
  },

  closing: {
    marginTop: "15px",

    position: "relative",
  },

  partner: {
    marginTop: "20px",

    fontSize: "16px",

    lineHeight: "1.6",
  },

  prayer: {
    position: "absolute",

    right: "20px",

    bottom: "-10px",
  },

  prayerLogo: {
    width: "80px",

    height: "80px",

    objectFit: "contain",

    display: "block",
  },
};

export default ReportPages3And4;
