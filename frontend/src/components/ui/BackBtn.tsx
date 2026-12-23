"use client"

import { useRouter } from "next/navigation";
import { ArrowLeft } from "../../../public/icons";
import Button from "./Button";

interface BackBtnProps {
    text?: string;
}

export default function BackBtn({text = "Back"}: BackBtnProps) {
    const router = useRouter();

  return (
    <Button 
        className="flex gap-2 items-center self-start cursor-pointer hover:border-blue-600"
        variant="comeback"
        onClick={() => router.back()}
    >
        <ArrowLeft/> {text}
    </Button>
  );
}