"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { DashPanel } from "@/components/product/comdash/dash-panel";
import { Btn } from "@/components/product/shared";
import { useSimulation } from "@/components/product/use-simulation";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  act,
  backupAdminSchema,
  backupPromptShown,
  type BackupAdminInput,
} from "@/services/comlinked";

const FIELDS: { name: keyof BackupAdminInput; label: string; type: string; auto: string }[] = [
  { name: "name", label: "Name", type: "text", auto: "name" },
  { name: "title", label: "Job title", type: "text", auto: "organization-title" },
  { name: "email", label: "Work email", type: "email", auto: "email" },
];

/** ComDash's prompt, from the second visit, to name a backup admin who covers for the primary
 * admin. Saving adds them, with nothing sent; it can be dismissed for the session. */
export function BackupAdminPrompt() {
  useSimulation();
  const form = useForm<BackupAdminInput>({
    resolver: zodResolver(backupAdminSchema),
    defaultValues: { name: "", title: "", email: "" },
  });
  if (!backupPromptShown()) return null;
  return (
    <DashPanel title="Name a backup admin">
      <p className="cd-lead">
        A backup admin covers for you: they accept connection requests and manage your people when
        you can’t. Nothing is sent to them.
      </p>
      <Form {...form}>
        <form
          className="a-fields"
          noValidate
          onSubmit={form.handleSubmit((values) => act.addBackupAdmin(values))}
        >
          {FIELDS.map((f) => (
            <FormField
              key={f.name}
              control={form.control}
              name={f.name}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="a-label">{f.label}</FormLabel>
                  <FormControl>
                    <Input className="a-input" type={f.type} autoComplete={f.auto} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
          <div className="a-acts">
            <Btn type="submit" cls="o">
              Save backup admin
            </Btn>
            <Btn cls="g" onClick={() => act.dismissBackupPrompt()}>
              Not now
            </Btn>
          </div>
        </form>
      </Form>
    </DashPanel>
  );
}
