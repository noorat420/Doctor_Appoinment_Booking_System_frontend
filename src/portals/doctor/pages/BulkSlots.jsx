import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { bulkCreateSlots } from "../../../services/slotService";
import BulkSlotForm from "../../../components/doctor/BulkSlotForm";
import { useToast } from "../../../components/ui/toast-context";
import { Button, PageHeader } from "../../../components/ui";
import { ArrowRightIcon, CheckCircleIcon, CloseIcon } from "../../../components/icons";
import { formatDay, startOfWeek } from "../../../lib/time";

function BulkSlots() {
  const toast = useToast();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);

  const create = async (values) => {
    try {
      const res = await bulkCreateSlots(values);
      setResult({ ...res, from: values.start_date, to: values.end_date });
      toast.success(`Created ${res.created}, skipped ${res.skipped}.`, { title: "Slots generated" });
      return res;
    } catch (err) {
      toast.error(err.message, { title: "Couldn't generate slots" });
      throw err;
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Schedule"
        title="Bulk slot generator"
        subtitle="Open weeks of appointments in one go. Patients can book them straight away."
      />

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-6 flex flex-col gap-4 rounded-card bg-success-soft p-5 ring-1 ring-green-600/15 sm:flex-row sm:items-center"
          >
            <CheckCircleIcon className="size-8 shrink-0 text-success" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-green-900">
                Created {result.created} {result.created === 1 ? "slot" : "slots"}
                {result.skipped > 0 && <>, skipped {result.skipped} that overlapped existing ones</>}
              </p>
              <p className="text-sm text-green-800">
                {formatDay(result.from)} – {formatDay(result.to)}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => navigate(`/doctor/availability?week=${startOfWeek(result.from)}`)}
              >
                View in availability
                <ArrowRightIcon className="size-4" />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Dismiss" onClick={() => setResult(null)}>
                <CloseIcon className="size-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <BulkSlotForm onSubmit={create} />
    </div>
  );
}

export default BulkSlots;
