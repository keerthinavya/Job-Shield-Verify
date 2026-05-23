import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface ReportJobModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReportJobModal({ open, onOpenChange }: ReportJobModalProps) {
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState("");
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    toast({
      title: "Report submitted",
      description: "Thank you for helping protect students.",
    });

    onOpenChange(false);
    setUrl("");
    setNotes("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Report a Suspicious Job Posting</DialogTitle>
          <DialogDescription>
            Help protect other students. Submit the job URL for further investigation by our team.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="url">Job URL <span className="text-red-500">*</span></Label>
            <Input
              id="url"
              placeholder="https://example.com/jobs/posting-123"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              data-testid="input-report-url"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Additional notes (optional)</Label>
            <Textarea
              id="notes"
              placeholder="Describe why this posting seems suspicious..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="resize-y"
              data-testid="textarea-report-notes"
            />
          </div>
          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="w-full sm:w-auto" data-testid="button-submit-report">
              Submit Report
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
