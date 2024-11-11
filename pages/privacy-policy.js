import Head from 'next/head';

export default function PrivacyPolicy() {
  const styles = {
    container: {
      maxWidth: '800px',
      margin: '2rem auto',
      padding: '2rem',
      backgroundColor: '#f9f9f9',
      borderRadius: '8px',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
      fontFamily: 'Roboto, sans-serif',
    },
    title: {
      fontSize: '2.5rem',
      marginBottom: '1rem',
      color: '#2b2b2b',
      textAlign: 'center',
    },
    updatedDate: {
      fontSize: '1rem',
      textAlign: 'center',
      marginBottom: '2rem',
      color: '#6c757d',
    },
    section: {
      marginBottom: '2rem',
    },
    sectionTitle: {
      fontSize: '1.8rem',
      marginTop: '2rem',
      color: '#1a73e8',
      borderBottom: '2px solid #e5e5e5',
      paddingBottom: '0.5rem',
    },
    paragraph: {
      marginBottom: '1rem',
      lineHeight: '1.6',
      color: '#4a4a4a',
    },
    list: {
      marginLeft: '1.5rem',
      listStyleType: 'disc',
      color: '#4a4a4a',
    },
    listItem: {
      marginBottom: '0.5rem',
    },
    contactList: {
      marginLeft: '1rem',
      listStyleType: 'none',
      padding: 0,
    },
    contactItem: {
      marginBottom: '0.5rem',
    },
  };

  return (
    <>
      <Head>
        <title>Privacy Policy - ProBot 9</title>
        <meta name="description" content="Privacy policy for ProBot 9" />
      </Head>
      <div style={styles.container}>
        <h1 style={styles.title}>Privacy Policy</h1>
        <p style={styles.updatedDate}>Last Updated: November 11, 2024</p>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>1. Introduction</h2>
          <p style={styles.paragraph}>
            Welcome to ProBot 9. We are committed to protecting your privacy and ensuring that your personal information is handled in a safe and responsible manner.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>2. Information We Collect</h2>
          <p style={styles.paragraph}>
            We may collect personal information from you when you use our services, including but not limited to:
          </p>
          <ul style={styles.list}>
            <li style={styles.listItem}>Personal identifiers (e.g., name, email address, phone number).</li>
            <li style={styles.listItem}>Social media profile information for integration purposes.</li>
            <li style={styles.listItem}>Usage data (e.g., IP address, browser type, and device information).</li>
          </ul>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>3. How We Use Your Information</h2>
          <p style={styles.paragraph}>We may use the information we collect for purposes such as:</p>
          <ul style={styles.list}>
            <li style={styles.listItem}>Providing and improving our services.</li>
            <li style={styles.listItem}>Personalizing your user experience.</li>
            <li style={styles.listItem}>Communicating with you for customer support and marketing.</li>
            <li style={styles.listItem}>Analyzing user behavior to enhance our platform.</li>
          </ul>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>4. Sharing Your Information</h2>
          <p style={styles.paragraph}>
            We do not share your personal information with third parties except as necessary to provide our services, comply with the law, or protect our rights.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>5. Data Security</h2>
          <p style={styles.paragraph}>
            We implement industry-standard security measures to protect your personal information from unauthorized access, disclosure, or misuse.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>6. Cookies and Tracking Technologies</h2>
          <p style={styles.paragraph}>
            We use cookies and similar technologies to enhance your experience on our platform. You can control the use of cookies through your browser settings.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>7. Third-Party Services</h2>
          <p style={styles.paragraph}>
            ProBot 9 integrates with various third-party platforms (e.g., Facebook, Instagram, LinkedIn) for marketing and social media management. Please review their respective privacy policies for more information.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>8. Your Rights</h2>
          <p style={styles.paragraph}>
            You have the right to access, update, or delete your personal information. If you wish to exercise any of these rights, please contact us.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>9. Changes to This Privacy Policy</h2>
          <p style={styles.paragraph}>
            We may update this Privacy Policy periodically. Any changes will be posted on this page, so please check back regularly.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>10. Contact Us</h2>
          <p style={styles.paragraph}>
            If you have any questions or concerns about our Privacy Policy, please contact us at:
          </p>
          <ul style={styles.contactList}>
            <li style={styles.contactItem}>Email: support@probot9.com</li>
            <li style={styles.contactItem}>Address: 123 ProBot Lane, Suite 101, Tech City</li>
          </ul>
        </section>
      </div>
    </>
  );
}
