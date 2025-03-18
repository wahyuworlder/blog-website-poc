import React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

export default function AboutPage() {
  const t = useTranslations("AboutPage");
  return (
    <>
      <h1>{t('title')}</h1>
      <Link href={"/"}>Kembali ke home</Link>
    </>
  );
}
