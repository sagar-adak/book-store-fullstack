const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


const User = require("../models/user");
const { authenticateToken } = require("./userAuth");
// const user = require("../models/user");

//Sign up
router.post("/Sing-up", async (req, res) => {
    try {
        const { username, email, password, address } = req.body;
        //check username length is more then 3
        if (username.length < 4) {
            return res.status(400)
                .json({ message: "Username length should be greather then 3 " });
        }

        //check username already exists?
        const existingUsername = await User.findOne({ username: username });
        if (existingUsername) {
            return res.status(400)
                .json({ message: "Username alredy exists " });
        }

        //check email already exists?
        const existingEmail = await User.findOne({ email: email });
        if (existingEmail) {
            return res.status(400)
                .json({ message: "Email alredy exists " });
        }


        //check password's length
        if (password.length <= 5) {
            return res.status(400)
                .json({ message: "Password's length should be greather then 5 " });
        }

        const hashPass = await bcrypt.hash(password, 10);

        const newUser = new User({
            username: username,
            email: email,
            password: hashPass,
            address: address,
        });
        await newUser.save();
        return res.status(200).json({ message: "Singup Successfully" });
    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
});

// Sign in
router.post("/Sing-in", async (req, res) => {
    try {
        const { username, password } = req.body;

        const existingUser = await User.findOne({ username });
        if (!existingUser) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        // bcrypt compare without callback
        const isMatch = await bcrypt.compare(password, existingUser.password);
        if (isMatch) {
            const authClaims = [{ name: existingUser.username },
            { role: existingUser.role }
            ];
            const token = jwt.sign({ authClaims }, "bookStore123", { expiresIn: "30d", })
            return res.status(200).json({
                id: existingUser.id,
                role: existingUser.role,
                token: token,
            });
        }

        return res.status(400).json({ message: "Invalid credentials" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
});



//get-user-information
router.get("/get-user-information", authenticateToken, async (req, res) => {
    try {
        // Resolve the account from the verified token instead of trusting a
        // separate user ID header that may be stale or belong to another login.
        const username = req.user.authClaims?.find((claim) => claim.name)?.name;
        if (!username) {
            return res.status(401).json({ message: "Authentication token does not identify a user" });
        }

        const data = await User.findOne({ username }).select("-password");

        if (!data) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
});


//update address
router.put("/update-address", authenticateToken, async (req, res) => {
    try {
        const id = req.headers["id"];
        const { address } = req.body;
        await User.findByIdAndUpdate(id, { address: address });
        return res.status(200).json({ message: "Address updated successfully" });

    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
});


module.exports = router;
