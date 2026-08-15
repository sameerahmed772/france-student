import * as React from "react";

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Text,
} from "@react-email/components";

import * as s from "./theme";

interface SignupEmailProps {
  siteName: string;
  siteUrl: string;
  recipient: string;
  confirmationUrl: string;
  token?: string;
}

export const SignupEmail = ({
  siteName,
  siteUrl,
  recipient,
  confirmationUrl,
  token,
}: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>
      {token
        ? `${token} is your ${siteName} verification code`
        : `Confirm your email for ${siteName}`}
    </Preview>
    <Body style={s.main}>
      <Container style={s.container}>
        <Text style={s.brand}>{siteName}</Text>
        <Heading style={s.h1}>Confirm your email</Heading>
        <Text style={s.text}>
          Thanks for creating an account for <strong>{recipient}</strong>. Use the 6-digit code
          below on the verification page to activate your account.
        </Text>
        {token ? (
          <div style={s.codeBox}>
            <Text style={s.codeLabel}>Your verification code</Text>
            <Text style={s.codeDigits}>{token}</Text>
          </div>
        ) : null}
        <Text style={s.text}>Or confirm in one click:</Text>
        <Button style={s.button} href={confirmationUrl}>
          Verify my email
        </Button>
        <Hr style={s.hr} />
        <Text style={s.footer}>
          This code expires in 60 minutes. If you didn't create an account at{" "}
          <Link href={siteUrl} style={s.link}>
            {siteName}
          </Link>
          , you can safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default SignupEmail;
