import React, { useState } from 'react';
import { pdfjs } from 'react-pdf';
import './App.css';

// Secure CDN for the worker. Bypasses Vite import issues.
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [splitPages, setSplitPages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  
  // States for the Modals
  const [isDonateModalOpen, setIsDonateModalOpen] = useState(false);
  const[isContactModalOpen, setIsContactModalOpen] = useState(false); // NEW STATE FOR CONTACT MODAL

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === "application/pdf") {
      setSelectedFile(file);
      splitPages.forEach(page => URL.revokeObjectURL(page.url));
      setSplitPages([]); 
      setErrorMessage("");
    } else {
      setSelectedFile(null);
      setErrorMessage("Please select a valid PDF file.");
      setSplitPages([]);
    }
  };

  // Convert PDF pages to Images
  const handleSplitToImages = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setErrorMessage("");

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const totalPages = pdf.numPages;
      
      const pagesData = [];
      const baseName = selectedFile.name.replace(/\.[^/.]+$/, "");

      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2.0 }); 
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: context, viewport: viewport }).promise;

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        const url = URL.createObjectURL(blob);

        pagesData.push({
          pageNumber: i,
          url: url,
          filename: `${baseName}_page_${i}.png`
        });
      }

      setSplitPages(pagesData);
    } catch (error) {
      console.error("Error converting to images:", error);
      setErrorMessage("An error occurred while processing the PDF.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="page-wrapper">
      {/* NAVIGATION BAR */}
      <nav className="navbar">
        {/* Clicking this section reloads the page */}
        <div className="nav-brand" onClick={() => window.location.reload()}>
          <span className="nav-logo-text">
            <img src="/splitter-logo.png" className="nav-logo-img" alt="Logo" />
          </span>
        </div>
        
        <div className="nav-links">
          {/* Changed from <a> link to a <button> that opens the contact modal */}
          <button onClick={() => setIsContactModalOpen(true)} className="nav-link nav-btn-reset">
            Contact Us
          </button>
          <button onClick={() => setIsDonateModalOpen(true)} className="nav-donate-btn">
            Donate Us
          </button>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <div className="container">
          <h1>PDF to Image Splitter</h1>
          <p>Upload a PDF to extract every page as a high-quality PNG image.</p>

          <div className="upload-section">
            <input 
              type="file" 
              accept="application/pdf" 
              onChange={handleFileChange} 
            />
            <button 
              onClick={handleSplitToImages} 
              disabled={!selectedFile || isProcessing}
              className="action-btn"
            >
              {isProcessing ? "Converting to Images..." : "Extract Images"}
            </button>
          </div>

          {errorMessage && <p className="error">{errorMessage}</p>}

          {splitPages.length > 0 && (
            <div className="results-section">
              <h2>Extracted Images ({splitPages.length} Pages)</h2>
              
              <div className="grid-container">
                {splitPages.map((page) => (
                  <div key={page.pageNumber} className="card">
                    <div className="preview-container">
                      <img 
                        src={page.url} 
                        alt={`Page ${page.pageNumber}`} 
                        className="preview-image" 
                      />
                    </div>
                    <h3>Page {page.pageNumber}</h3>
                    <a 
                      href={page.url} 
                      download={page.filename}
                      className="download-btn"
                    >
                      Download PNG
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-content">
          <p>&copy; {new Date().getFullYear()} Splitter. All rights reserved.</p>
          <div className="social-links">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">Twitter (X)</a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </div>
        </div>
      </footer>

      {/* CONTACT US MODAL */}
      {isContactModalOpen && (
        <div className="modal-overlay" onClick={() => setIsContactModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Contact Us ✉️</h2>
            <p>We'd love to hear from you! Reach out to us through the details below:</p>
            
            <div className="contact-info">
              <p><strong>Email:</strong> <a href="mailto:support@yourwebsite.com">kaushalhindurao@gmail.com</a></p>
              <p><strong>Phone:</strong> 91+ 9876543210</p>
              <p><strong>Address:</strong> 123 PDF Tool Street, Developer City</p>
            </div>

            <button className="close-modal-btn" onClick={() => setIsContactModalOpen(false)}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* DONATE MODAL */}
      {isDonateModalOpen && (
        <div className="modal-overlay" onClick={() => setIsDonateModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Support Our Work ❤️</h2>
            <p>Scan the QR code below to donate and help us keep this tool free!</p>
            
            <div className="qr-placeholder">
              <img src="/unnamed.png" alt="Donate QR Code" className="qr-image" />
            </div>

            <button className="close-modal-btn" onClick={() => setIsDonateModalOpen(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;