import * as React from "react";

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from "@react-email/components";

import * as s from "./theme";

interface MagicLinkEmailProps {
  siteName: string;
  confirmationUrl: string;
  token?: string;
}

export const MagicLinkEmail = ({ siteName, confirmationUrl, token }: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your sign-in link for {siteName}</Preview>
    <Body style={s.main}>
      <Container style={s.container}>
        <Text style={s.brand}>{siteName}</Text>
        <Heading style={s.h1}>Sign in</Heading>
        <Text style={s.text}>Click below to sign in to your account. No password needed.</Text>
        <Button style={s.button} href={confirmationUrl}>
          Sign in to {siteName}
        </Button>
        {token ? (
          <>
            <Text style={{ ...s.text, margin: "24px 0 12px" }}>Or enter this code:</Text>
            <div style={s.codeBox}>
              <Text style={s.codeLabel}>Sign-in code</Text>
              <Text style={s.codeDigits}>{token}</Text>
            </div>
          </>
        ) : null}
        <Hr style={s.hr} />
        <Text style={s.footer}>
          This link expires in 60 minutes and can be used once. If you didn't request it, ignore
          this email.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default MagicLinkEmail;
