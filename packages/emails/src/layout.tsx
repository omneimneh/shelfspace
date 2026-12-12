import type { ReactNode } from 'react';
import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from 'react-email';
import { colors, fonts } from './theme.ts';

export type EmailLayoutProps = {
  title: string;
  /** The line that mail apps show next to the subject. */
  preview: string;
  /** Why this person gets the email, and what to do if it was not them. */
  reason: string;
  children: ReactNode;
};

/** A ticket in a dark theater. It has no images, so nothing is ever blocked. */
export function EmailLayout({
  title,
  preview,
  reason,
  children,
}: EmailLayoutProps) {
  return (
    <Html lang="en">
      <Head>
        <meta name="color-scheme" content="dark" />
        <meta name="supported-color-schemes" content="dark" />
      </Head>
      <Preview>{preview}</Preview>
      <Body
        style={{
          margin: 0,
          backgroundColor: colors.background,
          color: colors.foreground,
          fontFamily: fonts.text,
        }}
      >
        <Container style={{ maxWidth: 520, padding: '32px 16px' }}>
          <Wordmark />
          <Section
            style={{
              backgroundColor: colors.panel,
              borderTop: `4px solid ${colors.accent}`,
              padding: '32px 28px',
            }}
          >
            <Heading
              as="h1"
              style={{
                margin: 0,
                color: colors.foreground,
                fontFamily: fonts.title,
                fontSize: 42,
                fontWeight: 400,
                lineHeight: '44px',
                textTransform: 'uppercase',
              }}
            >
              {title}
            </Heading>
            {children}
            <Hr
              style={{
                margin: '28px 0 16px',
                border: 0,
                borderTop: `2px dashed ${colors.line}`,
              }}
            />
            <Text
              style={{
                margin: 0,
                color: colors.muted,
                fontSize: 15,
                lineHeight: '22px',
              }}
            >
              {reason}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

/** The three books of the logo, drawn with table cells. */
function Wordmark() {
  const books = [
    { width: 6, color: colors.foreground, height: 22 },
    { width: 5, color: colors.foreground, height: 16 },
    { width: 6, color: colors.accent, height: 20 },
  ];
  return (
    <Row align="left" style={{ width: 'auto', marginBottom: 20 }}>
      {books.map(({ width, color, height }) => (
        <Column
          key={height}
          style={{ verticalAlign: 'bottom', paddingRight: 3 }}
        >
          <div style={{ width, height, backgroundColor: color, fontSize: 0 }} />
        </Column>
      ))}
      <Column
        style={{
          paddingLeft: 6,
          color: colors.foreground,
          fontSize: 22,
          fontWeight: 800,
          lineHeight: '22px',
          verticalAlign: 'bottom',
        }}
      >
        Shelfspace
      </Column>
    </Row>
  );
}

export function Paragraph({ children }: { children: ReactNode }) {
  return (
    <Text
      style={{
        margin: '16px 0 0',
        color: colors.foreground,
        fontSize: 17,
        lineHeight: '26px',
      }}
    >
      {children}
    </Text>
  );
}

export function MainButton({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <Button
      href={href}
      style={{
        marginTop: 24,
        padding: '15px 24px',
        borderRadius: 4,
        backgroundColor: colors.accent,
        color: colors.background,
        fontSize: 17,
        fontWeight: 800,
      }}
    >
      {children}
    </Button>
  );
}

/** For mail apps that break buttons, and for people who check links first. */
export function PlainLink({ href }: { href: string }) {
  return (
    <Text
      style={{
        margin: '20px 0 0',
        color: colors.muted,
        fontSize: 15,
        lineHeight: '22px',
        wordBreak: 'break-all',
      }}
    >
      Or copy this address into your browser:
      <br />
      <Link href={href} style={{ color: colors.accent }}>
        {href}
      </Link>
    </Text>
  );
}
