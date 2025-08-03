"use client";

import * as React from "react";
import { Camera, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { extractExpiryDate } from "@/ai/flows/extract-expiry-date";

type ScanExpiryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDateScanned: (date: Date) => void;
};

export function ScanExpiryDialog({ open, onOpenChange, onDateScanned }: ScanExpiryDialogProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = React.useState<boolean | null>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    async function getCameraPermission() {
      if (!open) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCameraPermission(true);
      } catch (error) {
        console.error("Error accessing camera:", error);
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: "Camera Access Denied",
          description: "Please enable camera permissions to scan expiry dates.",
        });
      }
    }
    getCameraPermission();

    return () => {
      // Cleanup: stop video stream when component unmounts or dialog closes
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [open, toast]);

  const handleCapture = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsProcessing(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL("image/jpeg");
        
        try {
            const result = await extractExpiryDate({ imageDataUri: dataUri });
            if (result.expiryDate) {
                // The AI returns a date string like "YYYY-MM-DD".
                // We must be careful with timezones. new Date("2024-05-20") might be May 19 depending on TZ.
                // Using new Date(year, month-1, day) avoids this.
                const dateParts = result.expiryDate.split('-').map(Number);
                if (dateParts.length === 3) {
                    const [year, month, day] = dateParts;
                    const parsedDate = new Date(year, month - 1, day);
                    if (!isNaN(parsedDate.getTime())) {
                        onDateScanned(parsedDate);
                    } else {
                        throw new Error("Invalid date format from AI");
                    }
                } else {
                    throw new Error("Invalid date format from AI");
                }
            } else {
                 toast({
                    variant: "destructive",
                    title: "Scan Failed",
                    description: "Could not find a date in the image. Please try again.",
                });
            }
        } catch (error) {
            console.error("Error extracting date:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "An error occurred while scanning. Please try again.",
            });
        }
    }
    setIsProcessing(false);
  };


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Scan Expiry Date</DialogTitle>
          <DialogDescription>
            Position the product's expiry date within the frame and capture.
          </DialogDescription>
        </DialogHeader>
        <div className="relative">
          <video
            ref={videoRef}
            className="w-full aspect-video rounded-md bg-muted"
            autoPlay
            playsInline
            muted
          />
          <canvas ref={canvasRef} className="hidden" />

          {hasCameraPermission === false && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Camera Access Required</AlertTitle>
              <AlertDescription>
                Please allow camera access in your browser settings to use this feature.
              </AlertDescription>
            </Alert>
          )}

           {isProcessing && (
            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center rounded-md">
                <Loader2 className="h-8 w-8 animate-spin text-primary"/>
                <p className="mt-2 text-sm font-medium">Analyzing Image...</p>
            </div>
          )}
        </div>
        <Button onClick={handleCapture} disabled={!hasCameraPermission || isProcessing}>
          <Camera className="mr-2 h-4 w-4" />
          {isProcessing ? "Processing..." : "Capture Date"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
