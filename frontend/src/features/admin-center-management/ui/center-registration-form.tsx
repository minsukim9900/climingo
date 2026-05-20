"use client";

import { useRouter } from "next/navigation";

import { type ChangeEvent, type FormEvent, useState } from "react";

import { Button, Input } from "@/shared/ui";

export function CenterRegistrationForm() {
  const router = useRouter();
  const [centerName, setCenterName] = useState("");
  const [address, setAddress] = useState("");
  const canSubmit = centerName.trim().length > 0;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    router.push("/admin/centers");
  };

  const handleCenterNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCenterName(event.target.value);
  };

  const handleAddressChange = (event: ChangeEvent<HTMLInputElement>) => {
    setAddress(event.target.value);
  };

  return (
    <form
      className="border-semantic-border-neutral-subtle bg-semantic-surface-container-default shadow-semantic-card-default rounded-semantic-surface-4xl space-y-5 border p-5"
      onSubmit={handleSubmit}
    >
      <Input
        label="암장 이름"
        onChange={handleCenterNameChange}
        placeholder="예: 더클라임 강남"
        required
        value={centerName}
      />
      <Input
        label="주소 또는 지역"
        onChange={handleAddressChange}
        placeholder="예: 서울 강남구"
        value={address}
      />
      <Button disabled={!canSubmit} raised size="lg" type="submit" width="full">
        암장 등록하기
      </Button>
    </form>
  );
}
