import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function testNodemailer() {
  console.log('🔍 Testing Nodemailer Configuration...\n');

  // Check if environment variables are set
  const email = process.env.NODEMAILER_EMAIL;
  const password = process.env.NODEMAILER_PASSWORD;

  console.log('📧 Email:', email ? `${email.substring(0, 3)}***@***` : '❌ NOT SET');
  console.log('🔑 Password:', password ? '***' : '❌ NOT SET');

  if (!email || !password) {
    console.error('\n❌ Error: NODEMAILER_EMAIL and NODEMAILER_PASSWORD must be set in your .env file');
    console.log('\n💡 Please add these to your .env file:');
    console.log('   NODEMAILER_EMAIL=your-email@gmail.com');
    console.log('   NODEMAILER_PASSWORD=your-app-password');
    console.log('\n📝 Note: For Gmail, you need to use an App Password, not your regular password.');
    console.log('   Learn more: https://support.google.com/accounts/answer/185833');
    process.exit(1);
  }

  // Create transporter
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: email,
      pass: password,
    },
    tls: {
      rejectUnauthorized: false
    }
  });

  // Verify connection
  console.log('\n🔌 Verifying connection...');
  try {
    await transporter.verify();
    console.log('✅ Connection verified successfully!\n');
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.log('\n💡 Common issues:');
    console.log('   1. Check if you\'re using an App Password (not your regular password)');
    console.log('   2. Make sure 2-Step Verification is enabled on your Google account');
    console.log('   3. Verify your credentials are correct');
    process.exit(1);
  }

  // Send test email
  console.log('📨 Sending test email...');
  const testEmail = process.argv[2] || email; // Use provided email or sender's email
  
  const mailOptions = {
    from: `"Signalist Test" <${email}>`,
    to: testEmail,
    subject: '✅ Nodemailer Test - Signalist',
    text: 'This is a test email from Signalist. If you received this, your nodemailer setup is working correctly!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #FDD458;">✅ Nodemailer Test Successful!</h2>
        <p>This is a test email from Signalist.</p>
        <p>If you received this email, your nodemailer configuration is working correctly! 🎉</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">Sent at: ${new Date().toLocaleString()}</p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Test email sent successfully!');
    console.log('📬 Message ID:', info.messageId);
    console.log('📧 Sent to:', testEmail);
    console.log('\n🎉 Your nodemailer setup is working perfectly!');
  } catch (error) {
    console.error('❌ Failed to send test email:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('   - Check your internet connection');
    console.log('   - Verify the recipient email address');
    console.log('   - Check if Gmail is blocking the connection');
    process.exit(1);
  }
}

testNodemailer().catch(console.error);

