"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Chrome, Apple, Mail, Lock, User } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { Progress } from "@/components/ui/progress";

export default function SignUpPage() {
  const router = useRouter();
  const toast = useToast();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const getPasswordStrength = () => {
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    if (/[^A-Za-z0-9]/.test(password)) strength += 25;
    return strength;
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      toast.error("Please fill in all inputs.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (getPasswordStrength() < 50) {
      toast.error("Password is too weak. Must include numbers, upper case, and symbols.");
      return;
    }

    if (!termsAccepted) {
      toast.error("You must accept the terms of service to sign up.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to register.");
      }

      toast.success("Account created successfully! Welcome to InsightFlow.");
      router.push("/sign-in");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to register. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const strength = getPasswordStrength();
  const strengthColor = strength <= 25 ? "bg-rose-500" : strength <= 50 ? "bg-amber-500" : strength <= 75 ? "bg-indigo-500" : "bg-emerald-500";

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl">Create Account</CardTitle>
        <CardDescription>
          Get started with automated insights and intelligence.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSignUp} className="flex flex-col gap-4">
          <Input
            label="Full Name"
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            leadingIcon={<User className="w-4 h-4" />}
            required
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="name@organization.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leadingIcon={<Mail className="w-4 h-4" />}
            required
          />
          <div className="flex flex-col gap-1.5 w-full text-left">
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leadingIcon={<Lock className="w-4 h-4" />}
              required
            />
            {password && (
              <div className="flex flex-col gap-1 px-1">
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden w-full">
                  <div className={`h-full ${strengthColor} transition-all`} style={{ width: `${strength}%` }} />
                </div>
                <span className="text-[10px] text-slate-500 font-bold select-none">
                  Password Strength: {strength <= 25 ? "Weak" : strength <= 50 ? "Fair" : strength <= 75 ? "Good" : "Excellent"}
                </span>
              </div>
            )}
          </div>
          <Input
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            leadingIcon={<Lock className="w-4 h-4" />}
            required
          />

          <div className="flex items-start gap-2.5 px-1 py-1 text-left select-none">
            <input
              type="checkbox"
              id="terms"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 w-4.5 h-4.5 text-indigo-600 border-slate-700 bg-slate-900 focus:ring-indigo-500/20 rounded cursor-pointer"
            />
            <label htmlFor="terms" className="text-xs text-slate-400 font-semibold cursor-pointer">
              I agree to the{" "}
              <a href="#" className="text-indigo-400 hover:underline">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#" className="text-indigo-400 hover:underline">
                Privacy Policy
              </a>
              .
            </label>
          </div>

          <Button type="submit" isLoading={isLoading} className="w-full mt-2">
            Create Account
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center text-xs font-semibold text-slate-500 border-t-0 select-none">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-indigo-400 hover:underline ml-1">
          Sign In
        </Link>
      </CardFooter>
    </Card>
  );
}
