package com.Backend.Event.Service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.WriterException;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.util.UUID;
import java.io.File;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendTicketEmail(String toEmail, String ticketDetails, String qrCodeImagePath) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true);

        helper.setTo(toEmail);
        helper.setSubject("Your Event Ticket");
        
        // Create HTML content for email
        String htmlContent = String.format("""
            <html>
                <body>
                    <h1>Your Event Ticket</h1>
                    <div style="margin: 20px 0; padding: 20px; border: 1px solid #ccc; border-radius: 5px;">
                        %s
                    </div>
                    <p>Please keep this email for your records.</p>
                    <p>Best regards,<br/>Event Team</p>
                </body>
            </html>
            """, ticketDetails.replace("\n", "<br/>"));
            
        helper.setText(htmlContent, true);
        
        // Only try to add QR code if path is provided and file exists
        if (qrCodeImagePath != null && new File(qrCodeImagePath).exists()) {
            helper.addInline("qrCodeImage", new File(qrCodeImagePath));
        }

        mailSender.send(message);
    }

    public String generateQRCode(String ticketId) {
        try {
            String qrCodeData = ticketId + "-" + UUID.randomUUID().toString();
            String filePath = "qr-codes/" + ticketId + ".png";
            
            // Create directory if it doesn't exist
            new File("qr-codes").mkdirs();
            
            // Generate QR Code
            QRCodeWriter qrCodeWriter = new QRCodeWriter();
            BitMatrix bitMatrix = qrCodeWriter.encode(qrCodeData, BarcodeFormat.QR_CODE, 200, 200);
            
            // Write to file
            MatrixToImageWriter.writeToPath(
                bitMatrix,
                "PNG",
                new File(filePath).toPath()
            );
            
            return filePath;
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate QR code", e);
        }
    }
}