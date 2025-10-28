import { Users } from '@/app/models';
import { invalidResponse, successfulResponse } from '@/utils';
import { createHash, createToken, verifyHash } from '../services';

class AuthController {
  async login(req, res) {
    const { email, password } = req.body;

    const user = await Users.findOne({ email });
    console.log("🚀 ~ AuthController ~ login ~ user:", user)
    if (!user) {
      return res.status(400).json(invalidResponse('User not found'));
    }

    const isPasswordValid = await verifyHash(user?.password, password);
    if (!isPasswordValid) {
      return res.status(400).json(invalidResponse('Email or password is incorrect'));
    }
    const { id, language } = user;

    const payload = { id, email, language };

    const token = createToken(payload);

    user.password = '';

    res.status(200).json(
      successfulResponse('Users logged in successfully!', {
        user,
        token,
      })
    );
  }

  register = async (req, res) => {
    const { email, password, language } = req.body;
    if (!language) {
      return res.status(409).json(invalidResponse('Language is required'));
    }

    const emailExist = await Users.findOne({ email });
    if (emailExist) {
      return res.status(409).json(invalidResponse('Email already exist.'));
    }

    const passwordHash = await createHash(password);

    const user = await Users.create({
      email,
      password: passwordHash,
      language: language
    })

    if (!user) {
      return res.status(400).json(invalidResponse('Registration failed'));
    }

    res
      .status(200)
      .json(successfulResponse('Registration successful', user));
  };
}

export const { login, register } = new AuthController();
