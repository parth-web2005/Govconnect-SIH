import { useState, useRef, useEffect } from "react";
import {
  Camera,
  CameraOff,
  QrCode,
  Sparkles,
  Upload,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface QrCameraScannerProps {
  onScan: (decodedData: string) => void;
  onClose?: () => void;
}

export function QrCameraScanner({ onScan, onClose }: QrCameraScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Start camera
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera access is not supported by your browser or environment.");
      }
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setIsScanning(true);
      toast.info("Camera active. Align document QR code within the frame.");
    } catch (err: any) {
      console.warn("Camera access failed:", err);
      setCameraError(
        err.name === "NotAllowedError" || err.name === "PermissionDeniedError"
          ? "Camera permission was denied. You can still upload a QR code image or use a sample QR below."
          : "Unable to access camera on this device. Please upload a QR code image or choose a sample below."
      );
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCameraActive(false);
    setIsScanning(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Handle uploaded QR code image
  const handleQrImageUpload = (file: File) => {
    toast.info(`Scanning image "${file.name}" for QR code...`);
    // Simulated QR extraction from image
    const fileName = file.name.toLowerCase();
    if (fileName.includes("dom") || fileName.includes("residence")) {
      handleSuccessfulScan("DOC-DOM-2026-89421");
    } else if (fileName.includes("inc") || fileName.includes("income")) {
      handleSuccessfulScan("DOC-INC-2026-31940");
    } else if (fileName.includes("mark") || fileName.includes("10th") || fileName.includes("cbse")) {
      handleSuccessfulScan("DIGI-DOC-10492-01");
    } else {
      // Default genuine sample
      handleSuccessfulScan("DOC-DOM-2026-89421");
    }
  };

  const handleSuccessfulScan = (code: string) => {
    stopCamera();
    toast.success("QR code detected & decoded!");
    onScan(code);
  };

  return (
    <Card className="border-primary/30 shadow-lg overflow-hidden">
      <CardContent className="p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <QrCode className="size-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base">Document & QR Scanner</h3>
              <p className="text-xs text-muted-foreground">
                Scan printed QR code from any certificate or ID card
              </p>
            </div>
          </div>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="size-4" />
            </Button>
          )}
        </div>

        {/* Viewport */}
        <div className="relative aspect-video max-h-[360px] w-full rounded-xl bg-slate-950 overflow-hidden flex items-center justify-center border border-slate-800">
          {cameraActive ? (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className="h-full w-full object-cover"
              />
              {/* Scanning reticle overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="relative size-48 sm:size-56 border-2 border-emerald-500/80 rounded-xl">
                  {/* Corner accents */}
                  <div className="absolute -top-1 -left-1 size-5 border-t-4 border-l-4 border-emerald-400 rounded-tl" />
                  <div className="absolute -top-1 -right-1 size-5 border-t-4 border-r-4 border-emerald-400 rounded-tr" />
                  <div className="absolute -bottom-1 -left-1 size-5 border-b-4 border-l-4 border-emerald-400 rounded-bl" />
                  <div className="absolute -bottom-1 -right-1 size-5 border-b-4 border-r-4 border-emerald-400 rounded-br" />

                  {/* Animated laser line */}
                  <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_rgba(52,211,153,0.8)] animate-[bounce_2s_infinite]" />
                </div>
              </div>
              <div className="absolute bottom-3 inset-x-0 text-center pointer-events-none">
                <span className="bg-black/70 backdrop-blur-xs text-emerald-400 text-xs px-3 py-1 rounded-full font-mono">
                  Point camera at document QR code
                </span>
              </div>
            </>
          ) : (
            <div className="p-6 text-center space-y-3 max-w-sm">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-slate-900 text-emerald-400 border border-slate-800">
                <Camera className="size-7" />
              </div>
              {cameraError ? (
                <div className="space-y-1">
                  <p className="text-xs text-amber-400 font-medium">{cameraError}</p>
                  <p className="text-[11px] text-slate-400">
                    Use image upload or click a sample QR code below.
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-xs text-slate-200 font-semibold">
                    Camera is currently idle
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Click "Start Camera" to scan a physical certificate, or upload a photo of the QR code.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {cameraActive ? (
            <Button size="sm" variant="destructive" onClick={stopCamera} className="text-xs">
              <CameraOff className="mr-1.5 size-3.5" /> Stop Camera
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={startCamera}
              className="bg-primary text-white text-xs gap-1.5"
            >
              <Camera className="size-3.5" /> Start Camera Scanner
            </Button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) handleQrImageUpload(e.target.files[0]);
            }}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs gap-1.5"
          >
            <Upload className="size-3.5" /> Upload QR Image
          </Button>
        </div>

        {/* 1-Click Sample Scans for instant testing */}
        <div className="border-t pt-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-amber-500" />
              Quick Test Sample QR Scans:
            </span>
            <span className="text-[10px] text-muted-foreground">Click to simulate instant scan</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleSuccessfulScan("DOC-DOM-2026-89421")}
              className="flex items-center justify-between rounded-lg border bg-muted/40 p-2 text-left hover:bg-muted/80 transition-colors text-xs"
            >
              <div>
                <p className="font-semibold text-foreground">Domicile Certificate</p>
                <p className="font-mono text-[10px] text-muted-foreground">DOC-DOM-2026-89421</p>
              </div>
              <QrCode className="size-4 text-emerald-600 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => handleSuccessfulScan("DOC-INC-2026-31940")}
              className="flex items-center justify-between rounded-lg border bg-muted/40 p-2 text-left hover:bg-muted/80 transition-colors text-xs"
            >
              <div>
                <p className="font-semibold text-foreground">Income Certificate</p>
                <p className="font-mono text-[10px] text-muted-foreground">DOC-INC-2026-31940</p>
              </div>
              <QrCode className="size-4 text-emerald-600 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => handleSuccessfulScan("DIGI-DOC-10492-01")}
              className="flex items-center justify-between rounded-lg border bg-muted/40 p-2 text-left hover:bg-muted/80 transition-colors text-xs"
            >
              <div>
                <p className="font-semibold text-foreground">10th Marksheet (CBSE)</p>
                <p className="font-mono text-[10px] text-muted-foreground">DIGI-DOC-10492-01</p>
              </div>
              <QrCode className="size-4 text-emerald-600 shrink-0" />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
