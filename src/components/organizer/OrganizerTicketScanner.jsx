import { useCallback, useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import api from "../../api/axiosConfig";
import "./OrganizerTicketScanner.css";

const SCANNER_ELEMENT_ID = "organizer-ticket-qr-reader";

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Unable to verify this ticket. Please try again."
  );
}

export default function OrganizerTicketScanner({ event, onClose }) {
  const scannerRef = useRef(null);
  const cameraRunningRef = useRef(false);
  const processingRef = useRef(false);
  const mountedRef = useRef(false);

  const [cameraLoading, setCameraLoading] = useState(true);
  const [cameraError, setCameraError] = useState("");
  const [manualToken, setManualToken] = useState("");
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [scanError, setScanError] = useState("");

  const eventId = event?.id;

  const stopCamera = useCallback(async () => {
    const scanner = scannerRef.current;

    if (!scanner) return;

    try {
      if (cameraRunningRef.current) {
        await scanner.stop();
        cameraRunningRef.current = false;
      }
    } catch (error) {
      console.warn("Unable to stop QR camera:", error);
    }
  }, []);

  const verifyToken = useCallback(
    async (rawToken) => {
      const token = String(rawToken || "").trim();

      if (!token || processingRef.current) return;

      // Validate selected event
      if (!eventId) {
        setScanError("Please select a valid event before scanning tickets.");
        return;
      }

      processingRef.current = true;
      setProcessing(true);
      setScanError("");
      setResult(null);
      setManualToken("");

      await stopCamera();

      try {
        const response = await api.post("/organizer/tickets/scan", {
          qrToken: token,
          eventId: Number(eventId),
        });

        if (!mountedRef.current) return;

        setResult(response.data);
      } catch (error) {
        if (!mountedRef.current) return;

        setScanError(getErrorMessage(error));
      } finally {
        processingRef.current = false;

        if (mountedRef.current) {
          setProcessing(false);
        }
      }
    },
    [stopCamera, eventId],
  );

  useEffect(() => {
    mountedRef.current = true;

    let cancelled = false;

    const startCamera = async () => {
      try {
        setCameraLoading(true);
        setCameraError("");

        const scanner = new Html5Qrcode(SCANNER_ELEMENT_ID);
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1,
          },
          (decodedText) => {
            if (!processingRef.current && !cancelled) {
              verifyToken(decodedText);
            }
          },
          () => {
            // Ignore normal frame-by-frame QR detection failures.
          },
        );

        if (cancelled) {
          try {
            await scanner.stop();
            await scanner.clear();
          } catch (error) {
            console.warn("Scanner cleanup:", error);
          }
          return;
        }

        cameraRunningRef.current = true;
        setCameraLoading(false);
      } catch (error) {
        if (!cancelled) {
          setCameraLoading(false);
          setCameraError(
            "Camera access is unavailable. Allow camera permission or enter the QR token manually.",
          );
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      mountedRef.current = false;

      const scanner = scannerRef.current;

      if (scanner) {
        const cleanup = async () => {
          try {
            if (cameraRunningRef.current) {
              await scanner.stop();
              cameraRunningRef.current = false;
            }
          } catch (error) {
            console.warn("Scanner stop during cleanup:", error);
          }

          try {
            await scanner.clear();
          } catch (error) {
            // Scanner may already have been cleared.
          }
        };

        cleanup();
      }
    };
  }, [verifyToken]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    verifyToken(manualToken);
  };

  const handleScanAgain = async () => {
    setResult(null);
    setScanError("");
    setManualToken("");
    setCameraError("");
    setCameraLoading(true);

    try {
      const scanner = scannerRef.current;

      if (!scanner) {
        setCameraError(
          "Camera could not be restarted. Please close and reopen the scanner.",
        );
        setCameraLoading(false);
        return;
      }

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1,
        },
        (decodedText) => {
          if (!processingRef.current) {
            verifyToken(decodedText);
          }
        },
        () => {},
      );

      cameraRunningRef.current = true;
      setCameraLoading(false);
    } catch (error) {
      setCameraLoading(false);
      setCameraError(
        "Unable to restart the camera. Please check camera permission.",
      );
    }
  };

  const handleClose = async () => {
    await stopCamera();
    onClose?.();
  };

  const isSuccessful =
    result?.success === true ||
    String(result?.status || "").toUpperCase() === "USED";

  return (
    <div
      className="organizer-scanner-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !processing) {
          handleClose();
        }
      }}
    >
      <section
        className="organizer-scanner-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="organizer-scanner-title"
      >
        <header className="organizer-scanner-header">
          <div>
            <span className="organizer-scanner-eyebrow">
              EVENTSPHERE • TICKET CHECK-IN
            </span>

            <h2 id="organizer-scanner-title">QR Ticket Scanner</h2>

            <p>
              Scan a customer's booking QR code to check in all tickets
              associated with that booking.
            </p>
          </div>

          <button
            type="button"
            className="organizer-scanner-close"
            onClick={handleClose}
            disabled={processing}
            aria-label="Close scanner"
          >
            ×
          </button>
        </header>

        {event && (
          <div className="organizer-scanner-event">
            <span>Selected event</span>
            <strong>{event.title || event.name || "Event"}</strong>

            {event.startDateTime && (
              <small>{new Date(event.startDateTime).toLocaleString()}</small>
            )}

            <small>Event ID: {eventId}</small>
          </div>
        )}

        <div className="organizer-scanner-body">
          <div className="organizer-scanner-camera-section">
            <div className="organizer-scanner-camera-heading">
              <div>
                <h3>Camera Scanner</h3>
                <p>Position the booking QR code inside the frame.</p>
              </div>

              <span className="organizer-scanner-live">
                <i />
                LIVE SCANNER
              </span>
            </div>

            <div className="organizer-scanner-camera-frame">
              <div
                id={SCANNER_ELEMENT_ID}
                className="organizer-scanner-reader"
              />

              {cameraLoading && !cameraError && (
                <div className="organizer-scanner-camera-overlay">
                  <span className="organizer-scanner-spinner" />
                  <p>Starting camera...</p>
                </div>
              )}

              {cameraError && (
                <div className="organizer-scanner-camera-overlay scanner-camera-error">
                  <span className="scanner-camera-error-icon">!</span>
                  <p>{cameraError}</p>
                </div>
              )}

              {processing && (
                <div className="organizer-scanner-camera-overlay">
                  <span className="organizer-scanner-spinner" />
                  <p>Verifying ticket...</p>
                </div>
              )}
            </div>

            <p className="organizer-scanner-camera-hint">
              Allow camera access when your browser asks for permission. Camera
              scanning requires HTTPS or localhost.
            </p>
          </div>

          <div className="organizer-scanner-manual-section">
            <div className="organizer-scanner-divider">
              <span>OR ENTER MANUALLY</span>
            </div>

            <form onSubmit={handleManualSubmit}>
              <label htmlFor="organizer-manual-qr-token">
                Booking QR token
              </label>

              <textarea
                id="organizer-manual-qr-token"
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                placeholder="Paste the QR token here..."
                rows={3}
                disabled={processing}
              />

              <button
                type="submit"
                className="organizer-scanner-verify-button"
                disabled={!manualToken.trim() || processing}
              >
                {processing ? "Verifying..." : "Verify Ticket"}
              </button>
            </form>
          </div>
        </div>

        {processing && (
          <div className="organizer-scanner-status scanner-status-loading">
            <span className="organizer-scanner-spinner" />
            <div>
              <strong>Checking ticket...</strong>
              <p>Please wait. Do not scan another QR code.</p>
            </div>
          </div>
        )}

        {result && (
          <div
            className={`organizer-scanner-status ${
              isSuccessful ? "scanner-status-success" : "scanner-status-error"
            }`}
          >
            <div className="organizer-scanner-result-icon">
              {isSuccessful ? "✓" : "!"}
            </div>

            <div className="organizer-scanner-result-content">
              <strong>
                {isSuccessful ? "Check-in successful" : "Ticket not verified"}
              </strong>

              <p>
                {result.message ||
                  (isSuccessful ?
                    "All tickets in this booking have been checked in."
                  : "The ticket could not be verified.")}
              </p>

              {result.eventTitle && <small>Event: {result.eventTitle}</small>}

              {result.ticketId && (
                <small>Ticket reference: #{result.ticketId}</small>
              )}
            </div>
          </div>
        )}

        {scanError && (
          <div className="organizer-scanner-status scanner-status-error">
            <div className="organizer-scanner-result-icon">!</div>

            <div className="organizer-scanner-result-content">
              <strong>Unable to check in</strong>
              <p>{scanError}</p>
            </div>
          </div>
        )}

        <footer className="organizer-scanner-footer">
          {result || scanError ?
            <button
              type="button"
              className="organizer-scanner-again-button"
              onClick={handleScanAgain}
              disabled={processing}
            >
              Scan Another Ticket
            </button>
          : null}

          <button
            type="button"
            className="organizer-scanner-cancel-button"
            onClick={handleClose}
            disabled={processing}
          >
            Close Scanner
          </button>
        </footer>
      </section>
    </div>
  );
}
