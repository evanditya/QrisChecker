import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const formSchema = z.object({
  pin: z.string().length(6, "PIN must be exactly 6 digits").regex(/^\d+$/, "PIN must be numbers only"),
});

interface PinInputProps {
  onSubmit: (pin: string) => void;
  isLoading: boolean;
}

export default function PinInput({ onSubmit, isLoading }: PinInputProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pin: "",
    },
  });

  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    onSubmit(values.pin);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6 w-full max-w-xs mx-auto">
        <FormField
          control={form.control}
          name="pin"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Input 
                    type="password" 
                    inputMode="numeric" 
                    placeholder="Enter 6-digit PIN" 
                    maxLength={6}
                    className="text-center text-2xl tracking-[0.5em] font-mono h-14 border-primary/20 focus-visible:ring-primary bg-white/50 backdrop-blur-sm shadow-inner"
                    disabled={isLoading}
                    autoComplete="off"
                    {...field}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                      field.onChange(value);
                      if (value.length === 6) {
                        form.handleSubmit(handleSubmit)();
                      }
                    }}
                  />
                </div>
              </FormControl>
              <FormMessage className="text-center" />
            </FormItem>
          )}
        />
        
        <Button 
          type="submit" 
          className="w-full bg-primary hover:bg-primary/90 text-white font-medium h-11" 
          disabled={isLoading || form.watch("pin").length !== 6}
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <span className="flex items-center gap-2">
              Authenticate <ArrowRight className="h-4 w-4" />
            </span>
          )}
        </Button>
      </form>
    </Form>
  );
}
