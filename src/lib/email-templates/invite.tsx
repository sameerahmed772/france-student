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

interface InviteEmailProps {
  siteName: string;
  siteUrl: string;
  confirmationUrl: string;
}

export const InviteEmail = ({ siteName, siteUrl, confirmationUrl }: InviteEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>You've been invited to {siteName}</Preview>
    <Body style={s.main}>
      <Container style={s.container}>
        <Text style={s.brand}>{siteName}</Text>
        <Heading style={s.h1}>You've been invited</Heading>
        <Text style={s.text}>
          You've been invited to join{" "}
          <Link href={siteUrl} style={s.link}>
            {siteName}
          </Link>{" "}
          — your companion for studying, living and staying in France. Accept the invitation to set
          up your account.
        </Text>
        <Button style={s.button} href={confirmationUrl}>
          Accept invitation
        </Button>
        <Hr style={s.hr} />
        <Text style={s.footer}>
          If you weren't expecting this invitation, you can safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default InviteEmail;
