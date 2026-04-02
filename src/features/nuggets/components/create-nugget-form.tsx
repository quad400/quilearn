"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useCreateNuggetForm } from "@/features/nuggets/hooks/use-create-nugget";
import { cn } from "@/lib/utils";
import Image from "next/image";

const selectClass = cn(
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm",
);

export function CreateNuggetForm() {
  const { form, onSubmit, isSubmitting } = useCreateNuggetForm();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input {...field}
                  placeholder="e.g. What is the cell cycle?"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="body"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Body</FormLabel>
              <FormControl>
                <Textarea rows={6} {...field} placeholder="e.g. The cell cycle is the process of a cell dividing and replicating its DNA." className="resize-none" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="imageFile"
          render={({ field: { onChange, onBlur, name, ref, value } }) => (
            <FormItem>
              <FormLabel>Image (optional, PNG/JPG, max 5MB)</FormLabel>
              <FormControl>
                <Input
                  type="file"
                  accept="image/png,image/jpeg"
                  name={name}
                  ref={ref}
                  onBlur={onBlur}
                  onChange={(e) => onChange(e.target.files?.[0])}
                />
              </FormControl>
              <FormMessage />
              {value ? (
                <div className="text-xs text-muted-foreground">
                  <Image
                    src={URL.createObjectURL(value as File)}
                    alt="Image placeholder"
                    width={200}
                    height={100}
                    className="object-cover rounded-md"
                  />
                </div>
              ) : null}
            </FormItem>
          )}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="courseTag"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course tag</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. BIO 101" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="topicTag"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Topic tag</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Cell division" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="confidence"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confidence</FormLabel>
              <FormControl>
                <select className={selectClass} {...field}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="visibility"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Visibility</FormLabel>
              <FormControl>
                <select className={selectClass} id="visibility" {...field}>
                  <option value="private">Private</option>
                  <option value="buddies">Study buddies</option>
                  <option value="public">Public</option>
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="allowFork"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-3">
                <div>
                  <FormLabel className="text-base">Allow fork</FormLabel>
                  <p className="text-xs text-muted-foreground">
                    Others can duplicate with attribution.
                  </p>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Publishing…" : "Publish nugget"}
        </Button>
      </form>
    </Form>
  );
}
