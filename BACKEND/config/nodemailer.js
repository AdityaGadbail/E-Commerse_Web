import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.SMPT_HOST,
    port: process.env.SMPT_PORT,
    secure: process.env.SMPT_SERVICE === 'gmail' ? true : false, // true for 465, false for other ports
    auth: {
        user: process.env.SMPT_MAIL,
        pass: process.env.SMPT_PASSWORD
    }
});

export default transporter;
