const fs = require("fs");
const zlib = require("node:zlib");//td

class safety {
    static isBuf(data) {
        if (!Buffer.isBuffer(data)) {throw new TypeError('Expected a Buffer')}
    };
    static isStr(data) {
        if (typeof data !== "string") {throw new TypeError("Expected a string")}
    };
    static isBool(data) {
        if (typeof data !== "boolean") {throw new TypeError("Expected a boolean")}
    };
    static isSafeInt(N) {
        if (!Number.isSafeInteger(N) || N <= 0) {throw new RangeError("Expected a positive safe integer")}
    };
    static isBig(N) {
        if (typeof N !== 'bigint') {throw new TypeError("Expected a BigInt")}
    };
    static isNotNull(A) {
        if (A === null) {throw new Error("Expected a non-null value")};
    };

    static isInRange(N, min, max) {
        if (N < min || N >= max) {throw new Error(`Expected a number in range [${min}, ${max})`)}
    };
    static isPositiveBig(N) {
        this.isBig(N);
        if (N <= 0n) {throw new Error("Expected a positive number")};
    };
    static isNonNegativeBig(N) {
        this.isBig(N);
        if (N < 0n) {throw new Error("Expected a non-negative BigInt")};
    };

    static isLen(data, len) {
        if (data.length !== len) {throw new Error(`Expected ${len} length`)}
    };
    static isMinLen(data, len) {
        if (data.length < len) {throw new Error(`Expected minimum length of ${len}`)}
    };
    static isMaxLen(data, len) {
        if (data.length > len) {throw new Error(`Expected maximum length of ${len}`)}
    };
    static isOneOf(data, values) {
        if (!values.includes(data)) {
            throw new Error(`Expected data to be one of: ${values.join(", ")}`)
        }
    };

    static isFunc(data) {
        if (typeof data !== "function") {throw new TypeError("Expected a function")}
    };
    static isArr(data) {
        if (!Array.isArray(data)) {throw new TypeError("Expected an array")}
    };
    static isMatrix(data) {
        this.isArr(data);
        this.isMinLen(data, 1);

        this.isArr(data[0]);
        this.isMinLen(data[0], 1);

        const len = data[0].length;

        for (const row of data) {
            this.isArr(row);
            this.isLen(row, len);
        };
    };

    static HACKED() {
        throw new Error(`You have been h4ck3d`)
    };  
};

class MISC {
    static splitEveryBytes(bytes, x, chunks = []) {
        for (let i = 0; i < bytes.length; i += x) {
            chunks.push(bytes.subarray(i, i + x))
        };
        return chunks;
    };
    static readFile(fp) {
        return fs.readFileSync(fp, "utf8");
    };
    static getAllPermutationStrings(arr) {
        // CHANGE NAME TO SOMETHING MORE DESCRIBING
        const result = [];

        function recurse(current, remaining) {
            if (current.length) result.push(current.join(""));

            for (let i = 0; i < remaining.length; i++) {
                recurse(
                    [...current, remaining[i]],
                    remaining.filter((_, j) => i !== j)
                );
            }
        }

        recurse([], arr);

        return result;
    };
    static slidingWindow(buf, windowSize) {
        safety.isBuf(buf);
        safety.isSafeInt(windowSize);

        const windows = [];

        for (let i = 0; i <= buf.length - windowSize; i++) {
            windows.push(buf.subarray(i, i + windowSize));
        };

        return windows;
    };
};

class MATRIX {

    static spiralRead(matrix, [start, dir]) {

        safety.isMatrix(matrix);
        safety.isOneOf(start, ["TL", "TR", "BL", "BR"]);
        safety.isOneOf(dir, ["L", "R"]);

        const result = [];

        // INITIAL BOUNDARIES
        let top = 0;
        let bottom = matrix.length - 1;
        let left = 0;
        let right = matrix[0].length - 1;

        // SIDE INDICES
        // 0 = TOP
        // 1 = RIGHT
        // 2 = BOTTOM
        // 3 = LEFT
        const corners = {
            TL: 0,
            TR: 1,
            BR: 2,
            BL: 3
        };

        // INITIAL SIDE
        let side = corners[start];

        if (dir === "L") {
            side = (side + 3) % 4;
        };

        // TRAVERSAL DIRECTION
        const R = dir === "R";

        while (top <= bottom && left <= right) {

            switch (side) {

                // TOP ROW
                case 0:
                    for (let col = 0; col <= right - left; col++) {
                        result.push(matrix[top][R ? left + col : right - col]);
                    };
                    top++;
                    break;

                // RIGHT COLUMN
                case 1:
                    for (let row = 0; row <= bottom - top; row++) {
                        result.push(matrix[R ? top + row : bottom - row][right]);
                    };
                    right--;
                    break;

                // BOTTOM ROW
                case 2:
                    for (let col = 0; col <= right - left; col++) {
                        result.push(matrix[bottom][R ? right - col : left + col]);
                    };
                    bottom--;
                    break;

                // LEFT COLUMN
                case 3:
                    for (let row = 0; row <= bottom - top; row++) {
                        result.push(matrix[R ? bottom - row : top + row][left]);
                    };
                    left++;
                    break;
            };

            // ADVANCE TO NEXT SIDE
            side = (side + (R ? 1 : 3)) % 4;
        };

        return result;
    };
    static spiralReadAll(matrix) {
        safety.isMatrix(matrix);

        const result = [];

        for (const M of this.getAllShapes(matrix)) {

            const rows = M.length;
            const cols = M[0].length;

            for (const start of ["TL", "TR", "BL", "BR"]) {
                for (const dir of ["L", "R"]) {

                    result.push({
                        rows,
                        cols,
                        start,
                        dir,
                        data: this.spiralRead(M, [start, dir])
                    });
                };
            };
        };

        return result;
    };
    static reshape(data, rows, cols) {
        safety.isArr(data);
        safety.isSafeInt(rows);
        safety.isSafeInt(cols);
        safety.isLen(data, rows * cols);

        return Array.from(
            {length: rows},
            (_, i) => data.slice(i * cols, (i + 1) * cols)
        );
    };
    static getAllShapes(matrix) {
        safety.isMatrix(matrix);

        const data = matrix.flat();

        return MATH.findFactorPairs(data.length).map(
            ([rows, cols]) => this.reshape(data, rows, cols)
        );
    };


    static getAllBinaryMappings(matrix) {
        safety.isMatrix(matrix);

        // FIND ALL UNIQUE VALUES
        const values = [...new Set(matrix.flat())].sort((a, b) => a - b);

        const result = [];

        // GENERATE ALL POSSIBLE BINARY MAPPINGS
        for (let i = 0; i < 2 ** values.length; i++) {

            const bits = i.toString(2).padStart(values.length, "0");

            // ASSIGN EACH VALUE TO 0 OR 1
            const mapping = Object.fromEntries(
                values.map((v, j) => [v, Number(bits[j])])
            );

            // APPLY MAPPING TO MATRIX
            const M = matrix.map(
                row => row.map(v => mapping[v])
            );

            result.push({
                mapping,
                matrix: M
            });
        };

        return result;
    };
};

class HASH {
    /** all hash functions return hex digests (strings) */
    // Derive every value that the original specification defines mathematically.
    // Hardcode only the values that the specification itself defines explicitly.

    static first64primes = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199,211,223,227,229,233,239,241,251,257,263,269,271,277,281,283,293,307,311];
    
    static sha256(A) {
        const T = 'slice', L = 'length', U = 'toString';
        
        safety.isBuf(A); A = A[U]('latin1');

        // ROTR 
        const R = (V,A) => {return V >>> A | V << 32 - A};

        let M = 2 ** 32;
        let i = 0, j = 0;
        let C, w, O, u, v, a, e, t, b;
        let E = '';
        let W = [];
        let B = A[L] * 8;
        let H = [];
        let k = [];
        let D = 0;
        let I = {};

        // INIT :: find first 64 prime numbers
        for (C = 2; D < 64; C++) {
            if (!I[C]) {
                for (i = 0; i < 313; i += C) {
                    I[i] = C
                };

                // gen initial hash values
                H[D] = C ** .5 * M | 0;

                // gen round constants
                k[D++] = C ** (1 / 3) * M | 0
            }
        };

        // pad message blocks
        for (A += '\x80'; A[L] % 64 - 56; A += '\0') {};

        // pack to 32-bit words
        for (i = 0; i < A[L];) {j = A.charCodeAt(i); W[i >> 2] |= j << (3 - i++ % 4 << 3)};

        // append the length (uint64) packed as 2 x 32 bits
        W[W[L]] = B / M | 0;
        W[W[L]] = B;

        // process blocks
        for (j = 0; j < W[L];) {
            // take 1 block :: 16 x 32 bits = 512 bits
            w = W[T](j, j += 16);

            // preserve prev hash state
            O = H;

            // initialize working hash state
            H = H[T](0, 8);

            // run 64 compression rounds
            for (i = 0; i < 64; ++i) {
                u = w[i - 15];
                v = w[i - 2 ];
                a = H[0];
                e = H[4];

                // calc T1 and expand the message schedule 
                t = H[7]
                    + (R(e, 6) ^ R(e, 11) ^ R(e, 25))
                    + (e & H[5] ^ ~e & H[6])
                    + k[i]
                    + (w[i] = i < 16 ? w[i] : w[i - 16]
                    + (R(u, 7) ^ R(u, 18) ^ u >>> 3)
                    + w[i - 7]
                    + (R(v, 17) ^ R(v, 19) ^ v >>> 10));

                // calc T2
                u = (R(a, 2) ^ R(a, 13) ^ R(a, 22))
                    + (a & H[1] ^ a & H[2] ^ H[1] & H[2]);

                // prepend sum of T1 and T2, shifting H right by 1 word
                H = [t + u].concat(H);

                // add T1 to H[4]
                H[4] += t;
            };

            // sum prev hash state with compressed hash state word by word (mod 2^32)
            for (i = 0; i < 8;) {H[i] = H[i] + O[i++] | 0};
        }

        // unpack and serialize final hash words to hex string
        for (i = 0; i < 8; i++) {
            for (j = 3; j + 1; b = H[i] >> j-- * 8 & 255, E += (b < 16 ? 0 : '') + b[U](16)) {};   
        }

        return E // always returns hex digest.
    };
    static sha256d(A) {
        return this.sha256(Buffer.from(this.sha256(A), 'hex'))
    };
    static ripemd160(A) {
        safety.isBuf(A);

        // MESSAGE PERMUTATIONS (RHO AND PI)
        const rho = [7,4,13,1,10,6,15,3,12,0,9,5,2,14,11,8];
        const pi = i => (9 * i + 5) % 16;

        // ROTATION AMOUNTS INDEXED BY ROUND AND MESSAGE WORD
        const rotations = [
            [11,14,15,12, 5, 8, 7, 9,11,13,14,15, 6, 7, 9, 8],
            [12,13,11,15, 6, 9, 9, 7,12,15,11,13, 7, 8, 7, 7],
            [13,15,14,11, 7, 7, 6, 8,13,14,13,12, 5, 5, 6, 9],
            [14,11,12,14, 8, 6, 5, 5,15,12,15,14, 9, 9, 8, 6],
            [15,12,13,13, 9, 5, 8, 6,14,11,12,11, 8, 6, 5, 5]
        ];

        // MESSAGE AND ROTATION SCHEDULES
        const RL = [], RR = [], SL = [], SR = [];

        let l = Array.from({length: 16}, (_, i) => i);
        let r = l.map(pi);

        for (let j = 0; j < 5; j++) {
            RL.push(...l);
            RR.push(...r);

            SL.push(...l.map(i => rotations[j][i]));
            SR.push(...r.map(i => rotations[j][i]));

            l = l.map(i => rho[i]);
            r = r.map(i => rho[i]);
        };

        // ROUND CONSTANTS
        const KL = [0,2,3,5,7].map(n => Math.sqrt(n) * 2 ** 30 >>> 0);
        const KR = [2,3,5,7,0].map(n => Math.cbrt(n) * 2 ** 30 >>> 0);

        // BOOLEAN FUNCTIONS
        const F = (j,x,y,z) => {
            if (j === 0) {return x ^ y ^ z};
            if (j === 1) {return (x & y) | (~x & z)};
            if (j === 2) {return (x | ~y) ^ z};
            if (j === 3) {return (x & z) | (y & ~z)};
            return x ^ (y | ~z);
        };

        // ROTL
        const R = (v,s) => (v << s) | (v >>> (32 - s));

        // PAD MESSAGE BLOCKS
        const W = Buffer.alloc(Math.ceil((A.length + 9) / 64) * 64);
        A.copy(W);
        W[A.length] = 0x80;

        // APPEND MESSAGE LENGTH (UINT64 LE)
        W.writeBigUInt64LE(BigInt(A.length) * 8n, W.length - 8);

        // INITIAL HASH STATE
        const B = Buffer.alloc(20);
        for (let i = 0; i < 8; i++) {B[i]     = 0x01 + i * 0x22; B[i + 8] = 0xfe - i * 0x22};
        for (let i = 0; i < 4; i++) {B[i + 16] = 0xf0 - i * 0x0f};
        const H = Array.from({length: 5}, (_, i) => B.readUInt32LE(i * 4));
        
        // PROCESS BLOCKS
        const X = new Uint32Array(16);
        for (let offset = 0; offset < W.length; offset += 64) {

            // LOAD 16 X 32-BIT WORDS
            for (let i = 0; i < 16; i++) {
                X[i] = W.readUInt32LE(offset + i * 4);
            };

            // INITIALIZE PARALLEL HASH STATES
            let [al,bl,cl,dl,el] = H;
            let [ar,br,cr,dr,er] = H;

            // RUN 5 ROUNDS OF 16 COMPRESSION STEPS
            for (let i = 0; i < 80; i++) {
                const j = i >>> 4;

                // LEFT BRANCH
                const tl = (R((al + F(j,bl,cl,dl) + X[RL[i]] + KL[j]) | 0, SL[i]) + el) | 0;

                al = el;
                el = dl;
                dl = R(cl,10);
                cl = bl;
                bl = tl;

                // RIGHT BRANCH
                const tr = (R((ar + F(4-j,br,cr,dr) + X[RR[i]] + KR[j]) | 0, SR[i]) + er) | 0;

                ar = er;
                er = dr;
                dr = R(cr,10);
                cr = br;
                br = tr;
            };

            // COMBINE PARALLEL HASH STATES
            const t = (H[1] + cl + dr) | 0;

            H[1] = (H[2] + dl + er) | 0;
            H[2] = (H[3] + el + ar) | 0;
            H[3] = (H[4] + al + br) | 0;
            H[4] = (H[0] + bl + cr) | 0;
            H[0] = t;
        };

        // SERIALIZE FINAL HASH WORDS
        const digest = Buffer.alloc(20);

        for (let i = 0; i < 5; i++) {
            digest.writeUInt32LE(H[i] >>> 0, i * 4);
        };

        return digest.toString("hex");
    };
    static hash160(A) {
        return this.ripemd160(Buffer.from(this.sha256(A), 'hex'))
    };
    static sha1(A) {
        safety.isBuf(A);

        // ROTL
        const R = (v,s) => (v << s) | (v >>> (32 - s));

        // PAD MESSAGE BLOCKS
        const W = Buffer.alloc(Math.ceil((A.length + 9) / 64) * 64);
        A.copy(W);
        W[A.length] = 0x80;

        // APPEND MESSAGE LENGTH (UINT64 BE)
        W.writeBigUInt64BE(BigInt(A.length) * 8n, W.length - 8);

        // INITIAL HASH STATE
        const B = Buffer.alloc(20);
        for (let i = 0; i < 8; i++) {B[i]     = 0x01 + i * 0x22; B[i + 8] = 0xfe - i * 0x22};
        for (let i = 0; i < 4; i++) {B[i + 16] = 0xf0 - i * 0x0f};
        const H = Array.from({length: 5}, (_, i) => B.readUInt32LE(i * 4));

        // ROUND CONSTANTS
        const K = [2,3,5,10].map(n => n ** .5 * 2 ** 30 >>> 0);

        // MESSAGE SCHEDULE
        const X = new Uint32Array(80);

        // PROCESS BLOCKS
        for (let offset = 0; offset < W.length; offset += 64) {

            // LOAD 16 X 32-BIT WORDS
            for (let i = 0; i < 16; i++) {
                X[i] = W.readUInt32BE(offset + i * 4);
            };

            // EXPAND MESSAGE SCHEDULE
            for (let i = 16; i < 80; i++) {
                X[i] = R(X[i-3] ^ X[i-8] ^ X[i-14] ^ X[i-16], 1);
            };

            // INITIALIZE WORKING HASH STATE
            let [a,b,c,d,e] = H;

            // RUN 4 ROUNDS OF 20 COMPRESSION STEPS
            for (let i = 0; i < 80; i++) {

                // BOOLEAN FUNCTIONS
                let f;

                if (i < 20) {f = (b & c) | (~b & d)}
                else if (i < 40) {f = b ^ c ^ d}
                else if (i < 60) {f = (b & c) | (b & d) | (c & d)}
                else {f = b ^ c ^ d};

                // COMPRESSION
                const t = (R(a,5) + f + e + K[Math.floor(i / 20)] + X[i]) | 0;

                e = d;
                d = c;
                c = R(b,30);
                b = a;
                a = t;
            };

            // COMBINE HASH STATES
            H[0] = (H[0] + a) | 0;
            H[1] = (H[1] + b) | 0;
            H[2] = (H[2] + c) | 0;
            H[3] = (H[3] + d) | 0;
            H[4] = (H[4] + e) | 0;
        };

        // SERIALIZE FINAL HASH WORDS
        const digest = Buffer.alloc(20);

        for (let i = 0; i < 5; i++) {
            digest.writeUInt32BE(H[i] >>> 0, i * 4);
        };

        return digest.toString("hex");
    };
    static sha512(A) {
        safety.isBuf(A);

        // 64-BIT MASK (2^64 - 1)
        const M = (1n << 64n) - 1n;

        // ROTR
        const R = (v,s) => ((v >> s) | (v << (64n - s))) & M;

        // INTEGER NTH ROOT
        const root = (n,k) => {
            let lo = 0n, hi = 1n;

            while (hi ** k <= n) {hi <<= 1n};

            while (hi - lo > 1n) {
                const mid = (lo + hi) >> 1n;

                if (mid ** k <= n) {lo = mid}
                else {hi = mid};
            };

            return lo;
        };

        // GENERATE FIRST 80 PRIME NUMBERS
        const primes = [];

        for (let n = 2; primes.length < 80; n++) {
            if (primes.every(p => n % p !== 0)) {primes.push(n)};
        };

        // INITIAL HASH STATE (FRACTIONAL SQUARE ROOTS)
        const H = primes.slice(0, 8).map(p =>
            root(BigInt(p) << 128n, 2n) & M
        );

        // ROUND CONSTANTS (FRACTIONAL CUBE ROOTS)
        const K = primes.map(p =>
            root(BigInt(p) << 192n, 3n) & M
        );

        // ALLOCATE PADDED MESSAGE WORDS
        const W = new Array(Math.ceil((A.length + 17) / 128) * 16).fill(0n);

        // PACK MESSAGE INTO 64-BIT WORDS
        for (let i = 0; i < A.length; i++) {
            W[Math.floor(i / 8)] |= BigInt(A[i]) << BigInt((7 - i % 8) * 8);
        };

        // APPEND PADDING BIT
        W[Math.floor(A.length / 8)] |= 0x80n << BigInt((7 - A.length % 8) * 8);

        // APPEND MESSAGE LENGTH (UINT128 BE)
        const B = BigInt(A.length) * 8n;
        W[W.length - 2] = B >> 64n;
        W[W.length - 1] = B & M;

        // PROCESS BLOCKS
        for (let j = 0; j < W.length; j += 16) {

            // TAKE 1 BLOCK :: 16 X 64 BITS = 1024 BITS
            const w = W.slice(j, j + 16);

            // INITIALIZE WORKING HASH STATE
            let [a,b,c,d,e,f,g,h] = H;

            // RUN 80 COMPRESSION ROUNDS
            for (let i = 0; i < 80; i++) {

                // EXPAND MESSAGE SCHEDULE
                if (i >= 16) {
                    const u = w[i-15], v = w[i-2];

                    w[i] = (
                        w[i-16]
                        + (R(u,1n) ^ R(u,8n) ^ (u >> 7n))
                        + w[i-7]
                        + (R(v,19n) ^ R(v,61n) ^ (v >> 6n))
                    ) & M;
                };

                // CALCULATE T1
                const t1 = (
                    h
                    + (R(e,14n) ^ R(e,18n) ^ R(e,41n))
                    + ((e & f) ^ (~e & g))
                    + K[i]
                    + w[i]
                ) & M;

                // CALCULATE T2
                const t2 = (
                    (R(a,28n) ^ R(a,34n) ^ R(a,39n))
                    + ((a & b) ^ (a & c) ^ (b & c))
                ) & M;

                // UPDATE WORKING HASH STATE
                h = g;
                g = f;
                f = e;
                e = (d + t1) & M;
                d = c;
                c = b;
                b = a;
                a = (t1 + t2) & M;
            };

            // COMBINE HASH STATES (MOD 2^64)
            const state = [a,b,c,d,e,f,g,h];

            for (let i = 0; i < 8; i++) {
                H[i] = (H[i] + state[i]) & M;
            };
        };

        // UNPACK AND SERIALIZE FINAL HASH WORDS
        let E = '';

        for (let i = 0; i < 8; i++) {
            for (let j = 7; j >= 0; j--) {
                const b = (H[i] >> BigInt(j * 8)) & 0xffn;
                E += (b < 16n ? '0' : '') + b.toString(16);
            };
        };

        return E;
    };

    static CRC32_POLYNOMIAL = [26,23,22,16,12,11,10,8,7,5,4,2,1,0];
    static CRC32_TABLE = (() => {

        // GENERATE REFLECTED POLYNOMIAL
        const P = this.CRC32_POLYNOMIAL.reduce(
            (n, x) => n | (1 << (31 - x)), 0
        ) >>> 0;

        // GENERATE LOOKUP TABLE
        return Uint32Array.from({length: 256}, (_, n) => {
            for (let i = 0; i < 8; i++) {
                n = (n & 1) ? P ^ (n >>> 1) : n >>> 1;
            };

            return n >>> 0;
        });

    })();
    static crc32(...buffers) {
        let crc = 0xffffffff;

        for (const buffer of buffers) {
            safety.isBuf(buffer);

            for (const byte of buffer) {
                crc = this.CRC32_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
            };
        };

        return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0");
    };

    /** @KDF Key Derivation Functions */
    static EVP_BytesToKey(keyLen, ivLen, digest, data, salt = null, count = 1) {
        safety.isBuf(data);
        safety.isOneOf(keyLen, [16, 24, 32]);
        safety.isOneOf(ivLen, [16]);
        
        safety.isSafeInt(count);
        if (salt !== null) {safety.isBuf(salt); safety.isLen(salt, 8)};

        safety.isStr(digest);
        if (!Object.hasOwn(HASH, digest)) {throw new Error(`Unsupported digest: ${digest}`)};
        safety.isFunc(HASH[digest]);

        // CONVERT HEX DIGEST TO RAW BYTES
        const H = A => Buffer.from(HASH[digest](A), "hex"); // replace

        // ALLOCATE KEYING MATERIAL
        const B = Buffer.alloc(keyLen + ivLen);
        const S = salt ?? Buffer.alloc(0);

        // INITIALIZE D_0 AS EMPTY
        let D = Buffer.alloc(0);

        // GENERATE DIGEST BLOCKS
        for (let offset = 0; offset < B.length;) {

            // D_i = HASH(D_(i-1) || data || salt)
            D = H(Buffer.concat([D, data, S]));

            // APPLY ADDITIONAL HASH ITERATIONS
            for (let i = 1; i < count; i++) {
                D = H(D);
            };

            // APPEND DERIVED BYTES
            if (!D.length) {throw new Error("Empty digest")};
            offset += D.copy(B, offset);
        };

        // EXTRACT KEY AND IV
        return {
            key: B.subarray(0, keyLen),
            iv: B.subarray(keyLen)
        };
    };

    static taggedHash(tag, A, digest) {
        safety.isStr(tag);
        safety.isBuf(A);

        safety.isStr(digest);
        if (!Object.hasOwn(HASH, digest)) {throw new Error(`Unsupported digest: ${digest}`)};
        safety.isFunc(HASH[digest]);

        // CONVERT HEX DIGEST TO RAW BYTES
        const H = A => Buffer.from(HASH[digest](A), "hex");

        // CONVERT TAG TO UTF-8 BYTES
        const T = Buffer.from(tag, "utf8");

        // HASH TAG
        const D = H(T);

        // CALCULATE TAGGED HASH
        return HASH[digest](Buffer.concat([D, D, A]));
    };

    // hmac
    // pbkdf2
    // murmurHash3
    // sipHash2_4
    // 
};

class OFFLINE {

    static randomBytes(N) {
        return Buffer.from("559aead08264d5795d3909718cdd05abd49572e84fe55590eef31a88a08fdffd","hex")
        // safety.HACKED();
        // TODO: SECURE RNG
    }
    
};

class ENCODING {

    /** @COMPACTSIZE */
    static compactSizeEncode(n) {
        if (typeof n === "number") {if (!Number.isSafeInteger(n)) {throw new Error("INVALID_COMPACT_SIZE")}; n = BigInt(n)};
        if (typeof n !== "bigint" || n < 0n || n > 0xffffffffffffffffn) {throw new Error("INVALID_COMPACT_SIZE")};

        if (n < 253n) {return Buffer.from([Number(n)])};
        if (n <= 0xffffn) {const buf = Buffer.alloc(3); buf[0] = 0xfd; buf.writeUInt16LE(Number(n), 1); return buf};
        if (n <= 0xffffffffn) {const buf = Buffer.alloc(5); buf[0] = 0xfe; buf.writeUInt32LE(Number(n), 1); return buf};
        if (n <= 0xffffffffffffffffn) {const buf = Buffer.alloc(9); buf[0] = 0xff; buf.writeBigUInt64LE(n, 1); return buf};

        throw new Error("INVALID_COMPACT_SIZE");
    };
    static compactSizeDecode(data, offset = 0) {
        if (!Buffer.isBuffer(data)) {throw new Error("INVALID_COMPACT_SIZE")};
        if (!Number.isSafeInteger(offset) || offset < 0 || offset >= data.length) {throw new Error("INVALID_COMPACT_SIZE")};

        const prefix = data[offset];

        if (prefix < 0xfd) {return {value: BigInt(prefix), bytesRead: 1}};
        if (prefix === 0xfd) {if (data.length - offset < 3) {throw new Error("INVALID_COMPACT_SIZE")}; const value = BigInt(data.readUInt16LE(offset + 1)); if (value < 253n) {throw new Error("NON_CANONICAL_COMPACT_SIZE")}; return {value, bytesRead: 3}};
        if (prefix === 0xfe) {if (data.length - offset < 5) {throw new Error("INVALID_COMPACT_SIZE")}; const value = BigInt(data.readUInt32LE(offset + 1)); if (value <= 0xffffn) {throw new Error("NON_CANONICAL_COMPACT_SIZE")}; return {value, bytesRead: 5}};
        if (prefix === 0xff) {if (data.length - offset < 9) {throw new Error("INVALID_COMPACT_SIZE")}; const value = data.readBigUInt64LE(offset + 1); if (value <= 0xffffffffn) {throw new Error("NON_CANONICAL_COMPACT_SIZE")}; return {value, bytesRead: 9}};

        throw new Error("INVALID_COMPACT_SIZE");
    };

    /** @BASE58  */
    static BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
    static base58Encode(data) {
        safety.isBuf(data);
        let number = 0n, encoded = "";
        for (const byte of data) {number = (number << 8n) | BigInt(byte)};
        while (number > 0n) {encoded = this.BASE58_ALPHABET[Number(number % 58n)] + encoded; number /= 58n};
        for (const byte of data) {if (byte !== 0) {break}; encoded = "1" + encoded};
        return encoded;
    };
    static base58Decode(data) {
        safety.isStr(data);
        let number = 0n;
        for (const char of data) {const index = this.BASE58_ALPHABET.indexOf(char); if (index === -1) {throw new Error("INVALID_ENCODING")}; number = number * 58n + BigInt(index)};
        let hex = number === 0n ? "" : number.toString(16);
        if (hex.length % 2) {hex = "0" + hex};
        const leadingZeros = data.match(/^1*/)[0].length;
        hex = "00".repeat(leadingZeros) + hex;
        return Buffer.from(hex, "hex");
    };
    static base58CheckEncode(payload) {
        return this.base58Encode(Buffer.concat([payload, Buffer.from(HASH.sha256d(payload), 'hex').subarray(0, 4)]));
    };
    static base58CheckDecode(data) {
        const decoded = this.base58Decode(data);
        if (decoded.length < 4) {throw new Error("INVALID_LENGTH")};
        const payload = decoded.subarray(0, -4);
        if (!decoded.subarray(-4).equals(Buffer.from(HASH.sha256d(payload), "hex").subarray(0, 4))) {throw new Error("INVALID_CHECKSUM")};
        return payload;
    };

    /** @BECH32 / @BECH32M */
    static BECH32_ALPHABET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
    static BECH32_GENERATOR = [0x3b6a57b2,0x26508e6d,0x1ea119fa,0x3d4233dd,0x2a1462b3];
    static BECH32_CONST = 0x00000001;
    static BECH32M_CONST = 0x2bc830a3;
    static bech32Polymod(hrp, data) {
        const values = [...[...hrp].map(c => c.charCodeAt(0) >> 5), 0, ...[...hrp].map(c => c.charCodeAt(0) & 31), ...data];
        let checksum = 1;

        for (const value of values) {
            const top = checksum >>> 25;
            checksum = ((checksum & 0x1ffffff) << 5) ^ value;
            for (let i = 0; i < 5; i++) {if ((top >>> i) & 1) {checksum ^= this.BECH32_GENERATOR[i]}}
        };

        return checksum;
    };
    static segwitEncode(hrp, program, version = 0) {
        safety.isStr(hrp); safety.isBuf(program);

        if (!["bc", "tb", "bcrt"].includes(hrp)) {throw new Error("INVALID_NETWORK")};
        if (!Number.isInteger(version) || version < 0 || version > 16) {throw new Error("INVALID_WITNESS_VERSION")};
        if (program.length < 2 || program.length > 40) {throw new Error("INVALID_WITNESS_PROGRAM")};
        if (version === 0 && program.length !== 20 && program.length !== 32) {throw new Error("INVALID_WITNESS_PROGRAM")};

        // ENCODE WITNESS PROGRAM
        const data = [version];
        let accumulator = 0, bits = 0;

        for (const byte of program) {
            accumulator = (accumulator << 8) | byte;
            bits += 8;
            while (bits >= 5) {
                bits -= 5;
                data.push((accumulator >>> bits) & 31);
            };
            accumulator &= (1 << bits) - 1;
        };

        if (bits) {data.push((accumulator << (5 - bits)) & 31)};

        // GENERATE CHECKSUM
        const constant = version === 0 ? this.BECH32_CONST : this.BECH32M_CONST;
        const checksum = this.bech32Polymod(hrp, [...data, 0, 0, 0, 0, 0, 0]) ^ constant;

        // APPEND CHECKSUM
        for (let i = 0; i < 6; i++) {
            data.push((checksum >>> (5 * (5 - i))) & 31);
        };

        // ENCODE ADDRESS
        return hrp + "1" + data.map(value => this.BECH32_ALPHABET[value]).join("");
    };
    static segwitDecode(address) {
        safety.isStr(address);
        if (/[^a-zA-Z0-9]/.test(address)) {throw new Error("INVALID_INPUT")};
        if (address.length < 14 || address.length > 76) {throw new Error("INVALID_LENGTH")};

        // REJECT MIXED CASE
        if (address !== address.toLowerCase() && address !== address.toUpperCase()) {throw new Error("MIXED_CASE")};
        address = address.toLowerCase();

        // DETERMINE HRP
        const separator = address.lastIndexOf("1");
        const hrp = address.slice(0, separator);

        if (separator < 1 || !["bc", "tb", "bcrt"].includes(hrp)) {throw new Error("INVALID_NETWORK")};

        // DECODE ADDRESS
        const data = [...address.slice(separator + 1)].map(c => this.BECH32_ALPHABET.indexOf(c));

        if (data.length < 7) {throw new Error("INVALID_LENGTH")};
        if (data.includes(-1)) {throw new Error("INVALID_ENCODING")};

        // DETERMINE WITNESS VERSION
        const version = data[0];

        if (version > 16) {throw new Error("INVALID_WITNESS_VERSION")};

        // VERIFY CHECKSUM
        const constant = version === 0 ? this.BECH32_CONST : this.BECH32M_CONST;

        if (this.bech32Polymod(hrp, data) !== constant) {throw new Error("INVALID_CHECKSUM")};

        // DECODE WITNESS PROGRAM
        const program = [];
        let accumulator = 0, bits = 0;

        for (const value of data.slice(1, -6)) {
            accumulator = (accumulator << 5) | value;
            bits += 5;

            if (bits >= 8) {
                bits -= 8;
                program.push((accumulator >>> bits) & 0xff);
            };

            accumulator &= (1 << bits) - 1;
        };

        if (bits >= 5 || accumulator !== 0 || program.length < 2 || program.length > 40) {throw new Error("INVALID_WITNESS_PROGRAM")};
        if (version === 0 && program.length !== 20 && program.length !== 32) {throw new Error("INVALID_WITNESS_PROGRAM")};

        return {address, hrp, version, program: Buffer.from(program)};
    };

    static intToBytesBE(V, L) {
        safety.isNonNegativeBig(V);
        safety.isSafeInt(L);

        // VALIDATE THAT INTEGER FITS WITHIN THE REQUESTED BYTE LENGTH
        safety.isInRange(V, 0n, 256n ** BigInt(L));

        // ALLOCATE OUTPUT BUFFER
        const B = Buffer.alloc(L);

        // SERIALIZE INTEGER (BIG ENDIAN)
        for (let i = L - 1; i >= 0; i--) {
            B[i] = Number(MATH.rem(V, 256n));
            V /= 256n;
        };

        return B;
    };
    static bytesBEToInt(B) {
        safety.isBuf(B);

        let V = 0n;

        // DESERIALIZE INTEGER (BIG ENDIAN)
        for (const byte of B) {
            V = (V * 256n) + BigInt(byte);
        };

        return V;
    };
    static intToBytesLE(V, L) {
        safety.isNonNegativeBig(V);
        safety.isSafeInt(L);

        // VALIDATE THAT INTEGER FITS WITHIN THE REQUESTED BYTE LENGTH
        safety.isInRange(V, 0n, 256n ** BigInt(L));

        // ALLOCATE OUTPUT BUFFER
        const B = Buffer.alloc(L);

        // SERIALIZE INTEGER (LITTLE ENDIAN)
        for (let i = 0; i < L; i++) {
            B[i] = Number(MATH.rem(V, 256n));
            V /= 256n;
        };

        return B;
    };
    static bytesLEToInt(B) {
        safety.isBuf(B);

        let V = 0n;

        // DESERIALIZE INTEGER (LITTLE ENDIAN)
        for (let i = B.length - 1; i >= 0; i--) {
            V = (V * 256n) + BigInt(B[i]);
        };

        return V;
    };

    static byteToBin8(B) {
        safety.isBuf(B);
        safety.isLen(B, 1);

        return B[0].toString(2).padStart(8, "0");
    };
    static bytesToBin8(B) {
        safety.isBuf(B);

        return Array.from(B, byte => byte.toString(2).padStart(8, "0")).join("");
    };

    // 
    // base64
    // base2-32
    // 
};

class BITCOIN {
    // LEGACY BITCOIN SIGNED MESSAGE PREFIX
    static SIGNED_MESSAGE_PREFIX = Buffer.from("\x18Bitcoin Signed Message:\x0a", "utf8");

    static privateKeyToWIF(data, compressed) {
        safety.isBuf(data);
        safety.isBool(compressed);
        safety.isLen(data, 32);

        // VALIDATE PRIVATE KEY
        SECP256K1.isValidPrivateKey(ENCODING.bytesBEToInt(data));

        // CONSTRUCT WIF PAYLOAD
        const payload = Buffer.concat([
            Buffer.from([0x80]),
            data,
            compressed ? Buffer.from([0x01]) : Buffer.alloc(0)
        ]);

        // ENCODE PAYLOAD WITH CHECKSUM
        return ENCODING.base58CheckEncode(payload);
    };
};

class CIPHER {
    static rabbit(data, key, iv = null) {
        safety.isBuf(data);
        safety.isBuf(key);

        if (key.length !== 16) {throw new Error("INVALID_KEY_LENGTH")};

        if (iv !== null) {
            safety.isBuf(iv);
            if (iv.length !== 8) {throw new Error("INVALID_IV_LENGTH")};
        };

        // WORD SIZE (2^32)
        const M = 2 ** 32;

        // ROTL
        const R = (v,s) => ((v << s) | (v >>> (32 - s))) >>> 0;

        // PACK 4 BYTES INTO WORD (LITTLE-ENDIAN)
        const read32 = (b,i) => (
            b[i]
            | (b[i+1] << 8)
            | (b[i+2] << 16)
            | (b[i+3] << 24)
        ) >>> 0;

        // JOIN TWO 16-BIT WORDS
        const join16 = (hi,lo) => ((hi << 16) | lo) >>> 0;

        // INTERNAL STATE
        const X = new Array(8);
        const C = new Array(8);
        const G = new Array(8);
        const K = new Array(8);

        // COUNTER CONSTANTS (REPEATED EVERY 3 WORDS)
        const A = [0x4d34d34d,0xd34d34d3,0x34d34d34];

        // COUNTER CARRY BIT
        let carry = 0;

        // NEXT-STATE FUNCTION
        const next = () => {

            // UPDATE COUNTER SYSTEM
            for (let j = 0; j < 8; j++) {
                const t = C[j] + A[j % 3] + carry;

                carry = t >= M ? 1 : 0;
                C[j] = t >>> 0;
            };

            // G-FUNCTION
            for (let j = 0; j < 8; j++) {
                const t = BigInt((X[j] + C[j]) >>> 0);
                const square = t * t;

                G[j] = Number(
                    (square ^ (square >> 32n)) & 0xffffffffn
                );
            };

            // UPDATE STATE VARIABLES
            for (let j = 0; j < 8; j++) {
                const u = G[(j + 7) % 8];
                const v = G[(j + 6) % 8];

                X[j] = (
                    G[j]
                    + (j % 2 ? R(u,8) : R(u,16))
                    + (j % 2 ? v : R(v,16))
                ) >>> 0;
            };
        };

        // DIVIDE 128-BIT KEY INTO 8 X 16-BIT SUBKEYS
        for (let j = 0; j < 8; j++) {
            K[j] = key[2*j] | (key[2*j+1] << 8);
        };

        // KEY SETUP
        for (let j = 0; j < 8; j++) {
            if (j % 2 === 0) {
                X[j] = join16(K[(j+1)%8], K[j]);
                C[j] = join16(K[(j+4)%8], K[(j+5)%8]);
            }
            else {
                X[j] = join16(K[(j+5)%8], K[(j+4)%8]);
                C[j] = join16(K[j], K[(j+1)%8]);
            };
        };

        // RUN 4 INITIAL STATE ITERATIONS
        for (let j = 0; j < 4; j++) {next()};

        // REINITIALIZE COUNTER VARIABLES
        for (let j = 0; j < 8; j++) {
            C[j] = (C[j] ^ X[(j+4)%8]) >>> 0;
        };

        // OPTIONAL IV SETUP
        if (iv !== null) {
            const u = read32(iv,0);
            const v = read32(iv,4);

            const I = [
                u,
                join16(v >>> 16, u >>> 16),
                v,
                join16(v & 0xffff, u & 0xffff)
            ];

            for (let j = 0; j < 8; j++) {
                C[j] = (C[j] ^ I[j % 4]) >>> 0;
            };

            // RUN 4 ADDITIONAL STATE ITERATIONS
            for (let j = 0; j < 4; j++) {next()};
        };

        // OUTPUT BUFFER
        const out = Buffer.alloc(data.length);

        // PROCESS 128-BIT BLOCKS
        for (let offset = 0; offset < data.length; offset += 16) {

            // UPDATE INTERNAL STATE
            next();

            // EXTRACT 128-BIT KEYSTREAM
            const S = [
                X[0] ^ (X[5] >>> 16) ^ (X[3] << 16),
                X[2] ^ (X[7] >>> 16) ^ (X[5] << 16),
                X[4] ^ (X[1] >>> 16) ^ (X[7] << 16),
                X[6] ^ (X[3] >>> 16) ^ (X[1] << 16)
            ];

            // XOR KEYSTREAM WITH MESSAGE
            for (let j = 0; j < 16 && offset+j < data.length; j++) {
                out[offset+j] = data[offset+j]
                    ^ ((S[j >>> 2] >>> ((j % 4) * 8)) & 0xff);
            };
        };

        return out;
    };

    // AES
};

class PNG {
    /** @CONSTANTS */
    static SIGNATURE = Buffer.from([
        137, 80, 78, 71, 13, 10, 26, 10
    ]);
    static ColorType = Object.freeze({
        GRAYSCALE:       0,
        RGB:             2,
        INDEXED:         3,
        GRAYSCALE_ALPHA: 4,
        RGBA:            6
    });
    static FilterType = Object.freeze({
        NONE:    0,
        SUB:     1,
        UP:      2,
        AVERAGE: 3,
        PAETH:   4
    });
    static InterlaceType = Object.freeze({
        NONE:  0,
        ADAM7: 1
    });

    /** @SIGNATURE */
    static isPNG(buffer) {
        safety.isBuf(buffer);
        safety.isMinLen(buffer, 8);

        return buffer.subarray(0, 8).equals(this.SIGNATURE);
    };

    /** @CHUNK_VALIDATION */
    static validateChunkType(type) {
        safety.isStr(type);
        safety.isLen(type, 4);

        if (!/^[A-Za-z]{4}$/.test(type)) {
            throw new Error("INVALID_CHUNK_TYPE");
        };
    };
    static validateChunk(type, data) {
        this.validateChunkType(type);
        safety.isBuf(data);
        safety.isMaxLen(data, 0x7fffffff);
    };

    /** @CHUNK_PROPERTIES */
    static isCritical(type) {
        this.validateChunkType(type);
        return (type.charCodeAt(0) & 32) === 0;
    };
    static isAncillary(type) {
        return !this.isCritical(type);
    };
    static isPrivate(type) {
        this.validateChunkType(type);
        return (type.charCodeAt(1) & 32) !== 0;
    };
    static isPublic(type) {
        return !this.isPrivate(type);
    };
    static hasReservedBit(type) {
        this.validateChunkType(type);
        return (type.charCodeAt(2) & 32) !== 0;
    };
    static isSafeToCopy(type) {
        this.validateChunkType(type);
        return (type.charCodeAt(3) & 32) !== 0;
    };

    /** @CHUNK_OPERATIONS */
    static createChunk(type, data = Buffer.alloc(0)) {
        this.validateChunk(type, data);

        return {
            type,
            data: Buffer.from(data)
        };
    };
    static readChunk(buffer, offset = 0, validateCRC = true) {
        safety.isBuf(buffer);
        safety.isBool(validateCRC);

        if (!Number.isSafeInteger(offset) || offset < 0) {
            throw new Error("INVALID_OFFSET");
        };

        if (offset + 12 > buffer.length) {
            throw new Error("INCOMPLETE_CHUNK");
        };

        // DETERMINE CHUNK LENGTH
        const length = buffer.readUInt32BE(offset);
        const end = offset + length + 12;

        if (length > 0x7fffffff) {
            throw new Error("INVALID_CHUNK_LENGTH");
        };

        if (end > buffer.length) {
            throw new Error("TRUNCATED_CHUNK");
        };

        // EXTRACT CHUNK TYPE, DATA AND CRC
        const typeBuffer = buffer.subarray(offset + 4, offset + 8);
        const type = typeBuffer.toString("latin1");
        const data = buffer.subarray(offset + 8, end - 4);
        const crc = buffer.subarray(end - 4, end).toString("hex");

        this.validateChunkType(type);

        // VERIFY CRC
        if (validateCRC && HASH.crc32(typeBuffer, data) !== crc) {
            throw new Error("INVALID_CHECKSUM");
        };

        return {
            chunk: {
                type,
                data: Buffer.from(data)
            },
            offset: end
        };
    };
    static writeChunk({type, data}) {
        this.validateChunk(type, data);

        const buffer = Buffer.alloc(data.length + 12);
        const typeBuffer = Buffer.from(type, "ascii");

        // WRITE LENGTH
        buffer.writeUInt32BE(data.length, 0);

        // WRITE TYPE
        typeBuffer.copy(buffer, 4);

        // WRITE DATA
        data.copy(buffer, 8);

        // CALCULATE AND WRITE CRC
        Buffer.from(HASH.crc32(typeBuffer, data), "hex")
            .copy(buffer, data.length + 8);

        return buffer;
    };

    /** @CHUNK_ARRAY_OPERATIONS */
    static getChunk(chunks, type) {
        this.validateChunkType(type);

        return chunks.find(
            chunk => chunk.type === type
        );
    };
    static getChunks(chunks, type) {
        this.validateChunkType(type);

        return chunks.filter(
            chunk => chunk.type === type
        );
    };
    static hasChunk(chunks, type) {
        return this.getChunk(chunks, type) !== undefined;
    };
    static addChunk(chunks, type, data, index) {
        const chunk = this.createChunk(type, data);

        // INSERT BEFORE IEND BY DEFAULT
        if (index === undefined) {
            index = chunks.findIndex(
                chunk => chunk.type === "IEND"
            );

            if (index === -1) {
                index = chunks.length;
            };
        };

        if (
            !Number.isSafeInteger(index) ||
            index < 0 ||
            index > chunks.length
        ) {
            throw new Error("INVALID_CHUNK_INDEX");
        };

        return [
            ...chunks.slice(0, index),
            chunk,
            ...chunks.slice(index)
        ];
    };
    static removeChunks(chunks, type) {
        this.validateChunkType(type);

        return chunks.filter(
            chunk => chunk.type !== type
        );
    };
    static replaceChunk(chunks, type, data) {
        this.validateChunk(type, data);

        const index = chunks.findIndex(
            chunk => chunk.type === type
        );

        if (index === -1) {
            throw new Error("CHUNK_NOT_FOUND");
        };

        const result = [...chunks];

        result[index] = this.createChunk(type, data);

        return result;
    };

    /** @STRUCTURAL_VALIDATION */
    static validateChunks(chunks) {
        if (!Array.isArray(chunks)) {
            throw new TypeError("Expected an array of chunks");
        };

        const critical = ["IHDR", "PLTE", "IDAT", "IEND"];

        // VALIDATE FIRST AND LAST CHUNKS
        if (chunks[0]?.type !== "IHDR") {
            throw new Error("MISSING_IHDR");
        };

        if (chunks.at(-1)?.type !== "IEND") {
            throw new Error("MISSING_IEND");
        };

        let seenIHDR = false;
        let seenPLTE = false;
        let seenIDAT = false;
        let endedIDAT = false;
        let seenIEND = false;

        for (const {type, data} of chunks) {

            this.validateChunk(type, data);

            // REJECT CHUNKS AFTER IEND
            if (seenIEND) {
                throw new Error("UNEXPECTED_CHUNK_AFTER_IEND");
            };

            // REJECT UNKNOWN CRITICAL CHUNKS
            if (this.isCritical(type) && !critical.includes(type)) {
                throw new Error("UNKNOWN_CRITICAL_CHUNK");
            };

            // TRACK END OF CONSECUTIVE IDAT CHUNKS
            if (seenIDAT && type !== "IDAT") {
                endedIDAT = true;
            };

            switch (type) {

                case "IHDR": {
                    if (seenIHDR || data.length !== 13) {
                        throw new Error("INVALID_IHDR");
                    };

                    seenIHDR = true;
                    break;
                };

                case "PLTE": {
                    if (
                        seenPLTE ||
                        seenIDAT ||
                        data.length === 0 ||
                        data.length > 768 ||
                        data.length % 3 !== 0
                    ) {
                        throw new Error("INVALID_PLTE");
                    };

                    seenPLTE = true;
                    break;
                };

                case "IDAT": {
                    if (endedIDAT) {
                        throw new Error("NON_CONSECUTIVE_IDAT");
                    };

                    seenIDAT = true;
                    break;
                };

                case "IEND": {
                    if (!seenIDAT || data.length !== 0) {
                        throw new Error("INVALID_IEND");
                    };

                    seenIEND = true;
                    break;
                };

            };
        };

        return true;
    };

    /** @HIGH_LEVEL_CHUNK_OPERATIONS */
    static readChunks(buffer, {validateCRC = true} = {}) {
        safety.isBool(validateCRC);

        if (!this.isPNG(buffer)) {
            throw new Error("INVALID_PNG_SIGNATURE");
        };

        const chunks = [];
        let offset = this.SIGNATURE.length;

        // PARSE ALL CHUNKS
        while (offset < buffer.length) {
            const result = this.readChunk(
                buffer,
                offset,
                validateCRC
            );

            chunks.push(result.chunk);
            offset = result.offset;
        };

        this.validateChunks(chunks);

        return chunks;
    };
    static writeChunks(chunks) {
        this.validateChunks(chunks);

        return Buffer.concat([
            this.SIGNATURE,
            ...chunks.map(chunk => this.writeChunk(chunk))
        ]);
    };

    /** @FILE_OPERATIONS */
    static readFile(fp, options) {
        safety.isStr(fp);

        return this.readChunks(
            fs.readFileSync(fp),
            options
        );
    };
    static writeFile(fp, chunks) {
        safety.isStr(fp);

        fs.writeFileSync(fp, this.writeChunks(chunks));
    };

    /** @COLOR_FORMATS */
    static COLOR_FORMATS = Object.freeze({
        0: Object.freeze({channels: 1, bitDepths: Object.freeze([1,2,4,8,16])}),
        2: Object.freeze({channels: 3, bitDepths: Object.freeze([8,16])}),
        3: Object.freeze({channels: 1, bitDepths: Object.freeze([1,2,4,8])}),
        4: Object.freeze({channels: 2, bitDepths: Object.freeze([8,16])}),
        6: Object.freeze({channels: 4, bitDepths: Object.freeze([8,16])})
    });

    /** @IMAGE_VALIDATION */
    static validateDimensions(width, height) {
        if (!Number.isInteger(width) || width < 1 || width > 0x7fffffff) {
            throw new Error("INVALID_WIDTH");
        };

        if (!Number.isInteger(height) || height < 1 || height > 0x7fffffff) {
            throw new Error("INVALID_HEIGHT");
        };
    };
    static validateColorType(colorType) {
        if (
            !Number.isInteger(colorType) ||
            !Object.hasOwn(this.COLOR_FORMATS, colorType)
        ) {
            throw new Error("INVALID_COLOR_TYPE");
        };
    };
    static validateBitDepth(colorType, bitDepth) {
        this.validateColorType(colorType);

        if (!this.COLOR_FORMATS[colorType].bitDepths.includes(bitDepth)) {
            throw new Error("INVALID_BIT_DEPTH");
        };
    };
    static validateIHDR({
        width,
        height,
        bitDepth,
        colorType,
        compressionMethod,
        filterMethod,
        interlaceMethod
    }) {
        this.validateDimensions(width, height);
        this.validateBitDepth(colorType, bitDepth);

        if (compressionMethod !== 0) {
            throw new Error("INVALID_COMPRESSION_METHOD");
        };

        if (filterMethod !== 0) {
            throw new Error("INVALID_FILTER_METHOD");
        };

        if (interlaceMethod !== 0 && interlaceMethod !== 1) {
            throw new Error("INVALID_INTERLACE_METHOD");
        };
    };

    /** @IMAGE_PROPERTIES */
    static getChannels(colorType) {
        this.validateColorType(colorType);

        return this.COLOR_FORMATS[colorType].channels;
    };
    static getBitsPerPixel(colorType, bitDepth) {
        this.validateBitDepth(colorType, bitDepth);

        return this.getChannels(colorType) * bitDepth;
    };
    static getBytesPerPixel(colorType, bitDepth) {
        return Math.ceil(
            this.getBitsPerPixel(colorType, bitDepth) / 8
        );
    };
    static getScanlineLength(width, colorType, bitDepth) {
        if (!Number.isInteger(width) || width < 1 || width > 0x7fffffff) {
            throw new Error("INVALID_WIDTH");
        };

        return Math.ceil(
            width * this.getBitsPerPixel(colorType, bitDepth) / 8
        );
    };
    static getMaxSampleValue(bitDepth) {
        if (![1,2,4,8,16].includes(bitDepth)) {
            throw new Error("INVALID_BIT_DEPTH");
        };

        return 2 ** bitDepth - 1;
    };

    /** @IHDR */
    static readIHDR(data) {
        safety.isBuf(data);
        safety.isLen(data, 13);

        const ihdr = {
            width:             data.readUInt32BE(0),
            height:            data.readUInt32BE(4),
            bitDepth:          data[8],
            colorType:         data[9],
            compressionMethod: data[10],
            filterMethod:      data[11],
            interlaceMethod:   data[12]
        };

        this.validateIHDR(ihdr);

        return ihdr;
    };
    static writeIHDR({
        width,
        height,
        bitDepth,
        colorType,
        compressionMethod = 0,
        filterMethod = 0,
        interlaceMethod = 0
    }) {
        this.validateIHDR({
            width,
            height,
            bitDepth,
            colorType,
            compressionMethod,
            filterMethod,
            interlaceMethod
        });

        const data = Buffer.alloc(13);

        data.writeUInt32BE(width, 0);
        data.writeUInt32BE(height, 4);

        data[8]  = bitDepth;
        data[9]  = colorType;
        data[10] = compressionMethod;
        data[11] = filterMethod;
        data[12] = interlaceMethod;

        return data;
    };

    /** @IDAT */
    static readIDAT(chunks) {
        const idat = this.getChunks(chunks, "IDAT");

        if (idat.length === 0) {
            throw new Error("MISSING_IDAT");
        };

        return Buffer.concat(
            idat.map(chunk => chunk.data)
        );
    };
    static writeIDAT(data, chunkSize = 65536) {
        safety.isBuf(data);
        safety.isMinLen(data, 1);

        if (
            !Number.isSafeInteger(chunkSize) ||
            chunkSize < 1 ||
            chunkSize > 0x7fffffff
        ) {
            throw new Error("INVALID_CHUNK_SIZE");
        };

        return MISC.splitEveryBytes(data, chunkSize).map(
            chunk => this.createChunk("IDAT", chunk)
        );
    };

    /** @COMPRESSION */
    static compress(data, level = zlib.constants.Z_DEFAULT_COMPRESSION) {
        safety.isBuf(data);

        if (!Number.isInteger(level) || level < -1 || level > 9) {
            throw new Error("INVALID_COMPRESSION_LEVEL");
        };

        return zlib.deflateSync(data, {level});
    };
    static decompress(data, maxOutputLength = 256 * 1024 ** 2) {
        safety.isBuf(data);

        if (!Number.isSafeInteger(maxOutputLength) || maxOutputLength < 1) {
            throw new Error("INVALID_OUTPUT_LENGTH");
        };

        return zlib.inflateSync(data, {maxOutputLength});
    };

    /** @FILTER_VALIDATION */
    static validateFilterType(type) {
        if (!Number.isInteger(type) || type < 0 || type > 4) {
            throw new Error("INVALID_FILTER_TYPE");
        };
    };
    static validateFilterInputs(scanline, previous, bpp) {
        safety.isBuf(scanline);

        if (previous !== null) {
            safety.isBuf(previous);
            safety.isLen(previous, scanline.length);
        };

        if (!Number.isSafeInteger(bpp) || bpp < 1) {
            throw new Error("INVALID_BYTES_PER_PIXEL");
        };
    };

    /** @PREDICTORS */
    static paeth(a, b, c) {
        const p = a + b - c;

        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);

        if (pa <= pb && pa <= pc) {return a};
        if (pb <= pc) {return b};

        return c;
    };
    static getPredictor(type, a, b, c) {
        switch (type) {
            case 0: return 0;
            case 1: return a;
            case 2: return b;
            case 3: return Math.floor((a + b) / 2);
            case 4: return this.paeth(a, b, c);
            default: throw new Error("INVALID_FILTER_TYPE");
        };
    };

    /** @FILTERING */
    static filter(scanline, previous, bpp, type) {
        this.validateFilterInputs(scanline, previous, bpp);
        this.validateFilterType(type);

        const result = Buffer.alloc(scanline.length);

        for (let i = 0; i < scanline.length; i++) {

            // DETERMINE NEIGHBORING BYTES
            const a = i >= bpp ? scanline[i - bpp] : 0;
            const b = previous !== null ? previous[i] : 0;
            const c = previous !== null && i >= bpp
                ? previous[i - bpp] : 0;

            // CALCULATE PREDICTOR
            const p = this.getPredictor(type, a, b, c);

            // FILTER BYTE (MODULO 256)
            result[i] = (scanline[i] - p) & 0xff;
        };

        return result;
    };
    static unfilter(scanline, previous, bpp, type) {
        this.validateFilterInputs(scanline, previous, bpp);
        this.validateFilterType(type);

        const result = Buffer.alloc(scanline.length);

        for (let i = 0; i < scanline.length; i++) {

            // DETERMINE NEIGHBORING BYTES
            const a = i >= bpp ? result[i - bpp] : 0;
            const b = previous !== null ? previous[i] : 0;
            const c = previous !== null && i >= bpp
                ? previous[i - bpp] : 0;

            // CALCULATE PREDICTOR
            const p = this.getPredictor(type, a, b, c);

            // RECONSTRUCT BYTE (MODULO 256)
            result[i] = (scanline[i] + p) & 0xff;
        };

        return result;
    };

    /** @FILTER_SELECTION */
    static SAD(scanline) {
        safety.isBuf(scanline);

        let score = 0;

        for (const byte of scanline) {
            score += Math.min(byte, 256 - byte);
        };

        return score;
    };
    static selectFilter(scanline, previous, bpp) {
        let bestType = 0;
        let bestData = null;
        let bestScore = Infinity;

        // ATTEMPT ALL FIVE FILTERS
        for (let type = 0; type < 5; type++) {

            const data = this.filter(scanline, previous, bpp, type);
            const score = this.SAD(data);

            // RETAIN FILTER WITH MINIMUM SAD
            if (score < bestScore) {
                bestType = type;
                bestData = data;
                bestScore = score;
            };
        };

        return {
            type: bestType,
            data: bestData,
            score: bestScore
        };
    };

    /** @SAMPLE_PROPERTIES */
    static getSampleCount(width, colorType) {
        this.validateDimensions(width, 1);

        return width * this.getChannels(colorType);
    };
    static getPackedSampleLength(sampleCount, bitDepth) {
        this.getMaxSampleValue(bitDepth);

        if (
            !Number.isSafeInteger(sampleCount) ||
            sampleCount < 0 ||
            sampleCount > Math.floor(Number.MAX_SAFE_INTEGER / bitDepth)
        ) {
            throw new Error("INVALID_SAMPLE_COUNT");
        };

        return Math.ceil(sampleCount * bitDepth / 8);
    };

    /** @SAMPLE_PACKING */
    static packSamples(samples, bitDepth) {
        const max = this.getMaxSampleValue(bitDepth);

        if (
            !Array.isArray(samples) &&
            !(samples instanceof Uint8Array) &&
            !(samples instanceof Uint16Array)
        ) {
            throw new TypeError("INVALID_SAMPLES");
        };

        const length = this.getPackedSampleLength(
            samples.length,
            bitDepth
        );

        const data = Buffer.alloc(length);

        for (let i = 0; i < samples.length; i++) {

            const sample = samples[i];

            // VALIDATE SAMPLE VALUE
            if (!Number.isInteger(sample) || sample < 0 || sample > max) {
                throw new Error("INVALID_SAMPLE_VALUE");
            };

            // PACK 16-BIT SAMPLE
            if (bitDepth === 16) {
                data.writeUInt16BE(sample, i * 2);
            }

            // PACK 8-BIT SAMPLE
            else if (bitDepth === 8) {
                data[i] = sample;
            }

            // PACK SUB-BYTE SAMPLE
            else {
                const bitOffset = i * bitDepth;
                const byteOffset = Math.floor(bitOffset / 8);
                const shift = 8 - bitDepth - (bitOffset % 8);

                data[byteOffset] |= sample << shift;
            };
        };

        return data;
    };
    static unpackSamples(data, bitDepth, sampleCount) {
        safety.isBuf(data);

        const mask = this.getMaxSampleValue(bitDepth);
        const length = this.getPackedSampleLength(sampleCount, bitDepth);

        safety.isLen(data, length);

        const samples = new Uint16Array(sampleCount);

        for (let i = 0; i < sampleCount; i++) {

            // UNPACK 16-BIT SAMPLE
            if (bitDepth === 16) {
                samples[i] = data.readUInt16BE(i * 2);
            }

            // UNPACK 8-BIT SAMPLE
            else if (bitDepth === 8) {
                samples[i] = data[i];
            }

            // UNPACK SUB-BYTE SAMPLE
            else {
                const bitOffset = i * bitDepth;
                const byteOffset = Math.floor(bitOffset / 8);
                const shift = 8 - bitDepth - (bitOffset % 8);

                samples[i] = (data[byteOffset] >>> shift) & mask;
            };
        };

        return samples;
    };

    /** @PLTE_VALIDATION */
    static validatePaletteLength(length, colorType, bitDepth) {
        this.validateBitDepth(colorType, bitDepth);

        if (colorType === 0 || colorType === 4) {
            throw new Error("PLTE_NOT_ALLOWED");
        };

        const max = colorType === 3 ? 2 ** bitDepth : 256;

        if (!Number.isInteger(length) || length < 1 || length > max) {
            throw new Error("INVALID_PALETTE_LENGTH");
        };
    };
    static validatePLTE(data, colorType, bitDepth) {
        safety.isBuf(data);

        if (data.length % 3 !== 0) {
            throw new Error("INVALID_PLTE_LENGTH");
        };

        this.validatePaletteLength(
            data.length / 3,
            colorType,
            bitDepth
        );
    };

    /** @PLTE */
    static readPLTE(data, colorType, bitDepth) {
        this.validatePLTE(data, colorType, bitDepth);

        return MISC.splitEveryBytes(data, 3).map(
            entry => Array.from(entry)
        );
    };
    static writePLTE(palette, colorType, bitDepth) {
        if (!Array.isArray(palette)) {
            throw new TypeError("INVALID_PALETTE");
        };

        this.validatePaletteLength(
            palette.length,
            colorType,
            bitDepth
        );

        for (const entry of palette) {
            if (!Array.isArray(entry)) {
                throw new TypeError("INVALID_PALETTE_ENTRY");
            };

            safety.isLen(entry, 3);
        };

        return this.packSamples(palette.flatMap(entry => [...entry]), 8);
    };

    /** @TRNS_VALIDATION */
    static validateTRNS(data, colorType, bitDepth, paletteLength) {
        safety.isBuf(data);
        this.validateBitDepth(colorType, bitDepth);

        switch (colorType) {

            case 0: {
                safety.isLen(data, 2);
                break;
            };

            case 2: {
                safety.isLen(data, 6);
                break;
            };

            case 3: {
                this.validatePaletteLength(
                    paletteLength,
                    colorType,
                    bitDepth
                );

                safety.isMaxLen(data, paletteLength);
                break;
            };

            default: {
                throw new Error("TRNS_NOT_ALLOWED");
            };

        };
    };

    /** @TRNS */
    static readTRNS(data, colorType, bitDepth, paletteLength) {
        this.validateTRNS(data, colorType, bitDepth, paletteLength);

        // INDEXED TRANSPARENCY
        if (colorType === 3) {
            return Array.from(data);
        };

        // GRAYSCALE / RGB TRANSPARENCY
        const mask = this.getMaxSampleValue(bitDepth);
        const samples = this.unpackSamples(data, 16, data.length / 2);

        return Array.from(samples, sample => sample & mask);
    };
    static writeTRNS(samples, colorType, bitDepth, paletteLength) {
        this.validateBitDepth(colorType, bitDepth);

        if (
            !Array.isArray(samples) &&
            !(samples instanceof Uint8Array) &&
            !(samples instanceof Uint16Array)
        ) {
            throw new TypeError("INVALID_SAMPLES");
        };

        let data;

        switch (colorType) {

            case 0:
            case 2: {
                safety.isLen(samples, this.getChannels(colorType));

                const max = this.getMaxSampleValue(bitDepth);

                for (const sample of samples) {
                    if (!Number.isInteger(sample) || sample < 0 || sample > max) {
                        throw new Error("INVALID_TRANSPARENCY_VALUE");
                    };
                };

                data = this.packSamples(samples, 16);
                break;
            };

            case 3: {
                this.validatePaletteLength(
                    paletteLength,
                    colorType,
                    bitDepth
                );

                safety.isMaxLen(samples, paletteLength);

                data = this.packSamples(samples, 8);
                break;
            };

            default: {
                throw new Error("TRNS_NOT_ALLOWED");
            };

        };

        return data;
    };

    /** @PALETTE_LOOKUP */
    static getPaletteEntry(palette, index, transparency = []) {
        if (
            !Number.isInteger(index) ||
            index < 0 ||
            index >= palette.length
        ) {
            throw new Error("INVALID_PALETTE_INDEX");
        };

        const [r, g, b] = palette[index];
        const a = transparency[index] ?? 255;

        return [r, g, b, a];
    };

    /** @ADAM7 */
    static ADAM7_PASSES = (() => {

        const passes = [[0,0,8,8]];

        for (let step = 8; step > 1; step /= 2) {

            // DOUBLE HORIZONTAL RESOLUTION
            passes.push([step / 2, 0, step, step]);

            // DOUBLE VERTICAL RESOLUTION
            passes.push([0, step / 2, step / 2, step]);
        };

        return Object.freeze(
            passes.map(pass => Object.freeze(pass))
        );

    })();
    static getPassDimension(size, start, step) {
        return Math.max(0, Math.ceil((size - start) / step));
    };
    static getPasses(width, height, interlaceMethod) {
        this.validateDimensions(width, height);

        // NON-INTERLACED IMAGE
        if (interlaceMethod === 0) {
            return [{
                pass: 0,
                startX: 0,
                startY: 0,
                stepX: 1,
                stepY: 1,
                width,
                height
            }];
        };

        if (interlaceMethod !== 1) {
            throw new Error("INVALID_INTERLACE_METHOD");
        };

        // ADAM7 INTERLACED IMAGE
        return this.ADAM7_PASSES.map(
            ([startX, startY, stepX, stepY], i) => ({
                pass: i + 1,
                startX,
                startY,
                stepX,
                stepY,
                width: this.getPassDimension(width, startX, stepX),
                height: this.getPassDimension(height, startY, stepY)
            })
        );
    };

    /** @PASS_VALIDATION */
    static validatePass(pass, width, height) {
        this.validateDimensions(width, height);

        const {
            startX,
            startY,
            stepX,
            stepY
        } = pass;

        if (
            !Number.isSafeInteger(startX) ||
            !Number.isSafeInteger(startY) ||
            !Number.isSafeInteger(stepX) ||
            !Number.isSafeInteger(stepY) ||
            startX < 0 ||
            startY < 0 ||
            stepX < 1 ||
            stepY < 1
        ) {
            throw new Error("INVALID_PASS");
        };

        if (
            pass.width !== this.getPassDimension(width, startX, stepX) ||
            pass.height !== this.getPassDimension(height, startY, stepY)
        ) {
            throw new Error("INVALID_PASS_DIMENSIONS");
        };
    };
    static getImageSampleCount(width, height, channels) {
        this.validateDimensions(width, height);

        if (!Number.isInteger(channels) || channels < 1 || channels > 4) {
            throw new Error("INVALID_CHANNEL_COUNT");
        };

        const count = width * height * channels;

        if (!Number.isSafeInteger(count)) {
            throw new Error("INVALID_SAMPLE_COUNT");
        };

        return count;
    };

    /** @PASS_OPERATIONS */
    static extractPass(samples, width, height, channels, pass) {
        this.validatePass(pass, width, height);

        if (!(samples instanceof Uint16Array)) {
            throw new TypeError("INVALID_SAMPLES");
        };

        safety.isLen(
            samples,
            this.getImageSampleCount(width, height, channels)
        );

        const result = new Uint16Array(
            pass.width * pass.height * channels
        );

        let offset = 0;

        for (let py = 0; py < pass.height; py++) {

            const y = pass.startY + py * pass.stepY;

            for (let px = 0; px < pass.width; px++) {

                const x = pass.startX + px * pass.stepX;
                const index = (y * width + x) * channels;

                // COPY PIXEL SAMPLES INTO PASS
                for (let c = 0; c < channels; c++) {
                    result[offset++] = samples[index + c];
                };
            };
        };

        return result;
    };
    static insertPass(samples, passSamples, width, height, channels, pass) {
        this.validatePass(pass, width, height);

        if (
            !(samples instanceof Uint16Array) ||
            !(passSamples instanceof Uint16Array)
        ) {
            throw new TypeError("INVALID_SAMPLES");
        };

        safety.isLen(
            samples,
            this.getImageSampleCount(width, height, channels)
        );

        safety.isLen(
            passSamples,
            pass.width * pass.height * channels
        );

        let offset = 0;

        for (let py = 0; py < pass.height; py++) {

            const y = pass.startY + py * pass.stepY;

            for (let px = 0; px < pass.width; px++) {

                const x = pass.startX + px * pass.stepX;
                const index = (y * width + x) * channels;

                // COPY PASS SAMPLES INTO ORIGINAL PIXEL POSITION
                for (let c = 0; c < channels; c++) {
                    samples[index + c] = passSamples[offset++];
                };
            };
        };

        return samples;
    };

    /** @FILTERED_DATA_LENGTH */
    static getFilteredDataLength(
        width,
        height,
        colorType,
        bitDepth,
        interlaceMethod
    ) {
        this.validateBitDepth(colorType, bitDepth);

        const passes = this.getPasses(width, height, interlaceMethod);

        let length = 0;

        for (const pass of passes) {

            // SKIP EMPTY PASSES
            if (pass.width === 0 || pass.height === 0) {
                continue;
            };

            const scanlineLength = this.getScanlineLength(
                pass.width,
                colorType,
                bitDepth
            );

            // INCLUDE ONE FILTER BYTE PER SCANLINE
            length += (scanlineLength + 1) * pass.height;

            if (!Number.isSafeInteger(length)) {
                throw new Error("INVALID_FILTERED_DATA_LENGTH");
            };
        };

        return length;
    };

    /** @METADATA_UTILITIES */
    // TODO: MOVE THESE INTO CLASSES
    static validateInteger(value, min, max) {
        if (!Number.isSafeInteger(value) || value < min || value > max) {
            throw new Error("INVALID_INTEGER");
        };
    };
    static validateKeyword(keyword) {
        safety.isStr(keyword);

        safety.isMinLen(keyword, 1);
        safety.isMaxLen(keyword, 79);

        if (
            /[^\x20-\x7e\xa1-\xff]/.test(keyword) ||
            keyword.startsWith(" ") ||
            keyword.endsWith(" ") ||
            keyword.includes("  ")
        ) {
            throw new Error("INVALID_KEYWORD");
        };
    };
    static encodeLatin1(text) {
        safety.isStr(text);

        if (/[^\x01-\xff]/.test(text)) {
            throw new Error("INVALID_LATIN1");
        };

        return Buffer.from(text, "latin1");
    };
    static decodeLatin1(data) {
        safety.isBuf(data);

        if (data.includes(0)) {
            throw new Error("INVALID_LATIN1");
        };

        return data.toString("latin1");
    };
    static encodeUTF8(text) {
        safety.isStr(text);

        if (text.includes("\0")) {
            throw new Error("INVALID_UTF8");
        };

        const data = Buffer.from(text, "utf8");

        if (this.decodeUTF8(data) !== text) {
            throw new Error("INVALID_UTF8");
        };

        return data;
    };
    static decodeUTF8(data) {
        safety.isBuf(data);

        if (data.includes(0)) {
            throw new Error("INVALID_UTF8");
        };

        return new TextDecoder("utf-8", {
            fatal: true,
            ignoreBOM: true
        }).decode(data);
    };
    static readNullField(data, offset = 0) {
        safety.isBuf(data);

        this.validateInteger(offset, 0, data.length);

        const end = data.indexOf(0, offset);

        if (end === -1) {
            throw new Error("MISSING_NULL_SEPARATOR");
        };

        return {
            data: data.subarray(offset, end),
            offset: end + 1
        };
    };
    static validateLanguageTag(tag) {
        safety.isStr(tag);

        if (
            tag !== "" &&
            !/^[a-zA-Z]{1,8}(?:-[a-zA-Z0-9]{1,8})*$/.test(tag)
        ) {
            throw new Error("INVALID_LANGUAGE_TAG");
        };

        if (/[^a-zA-Z0-9-]/.test(tag)) {
            throw new Error("INVALID_LANGUAGE_TAG");
        };
    };
    static validateDecimalString(value, positive = false) {
        safety.isStr(value);
        safety.isBool(positive);

        if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?(?![\s\S])/.test(value)) {
            throw new Error("INVALID_DECIMAL");
        };

        if (positive) {
            const mantissa = value.split(/[eE]/)[0];

            if (value.startsWith("-") || !/[1-9]/.test(mantissa)) {
                throw new Error("INVALID_POSITIVE_DECIMAL");
            };
        };
    };

    /** @BINARY_FIELD_OPERATIONS */
    // Each field is defined as [name, bytes, signed].
    static readFields(data, fields) {
        safety.isBuf(data);

        const length = fields.reduce(
            (sum, [, bytes]) => sum + bytes, 0
        );

        safety.isLen(data, length);

        const result = {};
        let offset = 0;

        for (const [name, bytes, signed = false] of fields) {
            result[name] = signed
                ? data.readIntBE(offset, bytes)
                : data.readUIntBE(offset, bytes);

            offset += bytes;
        };

        return result;
    };
    static writeFields(values, fields) {
        const length = fields.reduce(
            (sum, [, bytes]) => sum + bytes, 0
        );

        const data = Buffer.alloc(length);
        let offset = 0;

        for (const [name, bytes, signed = false] of fields) {

            const value = values[name];
            const bits = bytes * 8;

            const min = signed ? -(2 ** (bits - 1)) : 0;
            const max = signed
                ? 2 ** (bits - 1) - 1
                : 2 ** bits - 1;

            this.validateInteger(value, min, max);

            if (signed) {
                data.writeIntBE(value, offset, bytes);
            } else {
                data.writeUIntBE(value, offset, bytes);
            };

            offset += bytes;
        };

        return data;
    };

    /** @CHUNK_FIELDS */
    static CHUNK_FIELDS = Object.freeze(
        Object.fromEntries(
            Object.entries({

                CHRM: [
                    ["whiteX", 4],
                    ["whiteY", 4],
                    ["redX",   4],
                    ["redY",   4],
                    ["greenX", 4],
                    ["greenY", 4],
                    ["blueX",  4],
                    ["blueY",  4]
                ],

                GAMA: [
                    ["gamma", 4]
                ],

                CICP: [
                    ["colorPrimaries",      1],
                    ["transferFunction",    1],
                    ["matrixCoefficients",  1],
                    ["videoFullRangeFlag",  1]
                ],

                MDCV: [
                    ["redX",         2],
                    ["redY",         2],
                    ["greenX",       2],
                    ["greenY",       2],
                    ["blueX",        2],
                    ["blueY",        2],
                    ["whiteX",       2],
                    ["whiteY",       2],
                    ["maxLuminance", 4],
                    ["minLuminance", 4]
                ],

                CLLI: [
                    ["maxCLL",  4],
                    ["maxFALL", 4]
                ],

                PHYS: [
                    ["pixelsPerUnitX", 4],
                    ["pixelsPerUnitY", 4],
                    ["unit",           1]
                ],

                TIME: [
                    ["year",   2],
                    ["month",  1],
                    ["day",    1],
                    ["hour",   1],
                    ["minute", 1],
                    ["second", 1]
                ],

                OFFS: [
                    ["x",    4, true],
                    ["y",    4, true],
                    ["unit", 1]
                ],

                GIFG: [
                    ["disposalMethod", 1],
                    ["userInputFlag",  1],
                    ["delayTime",      2]
                ],

                GIFT: [
                    ["left",       4, true],
                    ["top",        4, true],
                    ["width",      4],
                    ["height",     4],
                    ["cellWidth",  1],
                    ["cellHeight", 1],
                    ["foregroundR", 1],
                    ["foregroundG", 1],
                    ["foregroundB", 1],
                    ["backgroundR", 1],
                    ["backgroundG", 1],
                    ["backgroundB", 1]
                ],

                ACTL: [
                    ["numFrames", 4],
                    ["numPlays",  4]
                ],

                FCTL: [
                    ["sequenceNumber", 4],
                    ["width",          4],
                    ["height",         4],
                    ["xOffset",        4],
                    ["yOffset",        4],
                    ["delayNum",       2],
                    ["delayDen",       2],
                    ["disposeOp",      1],
                    ["blendOp",        1]
                ]

            }).map(([name, fields]) => [
                name,
                Object.freeze(fields.map(field => Object.freeze(field)))
            ])
        )
    );

    /** @TEXT */
    static readTEXT(data) {
        const field = this.readNullField(data);

        const keyword = this.decodeLatin1(field.data);
        const text = this.decodeLatin1(data.subarray(field.offset));

        this.validateKeyword(keyword);

        return {keyword, text};
    };
    static writeTEXT(keyword, text) {
        this.validateKeyword(keyword);

        return Buffer.concat([
            this.encodeLatin1(keyword),
            Buffer.from([0]),
            this.encodeLatin1(text)
        ]);
    };

    /** @ZTXT */
    static readZTXT(data, maxOutputLength) {
        const field = this.readNullField(data);

        const keyword = this.decodeLatin1(field.data);
        this.validateKeyword(keyword);

        safety.isMinLen(data, field.offset + 2);

        const compressionMethod = data[field.offset];

        if (compressionMethod !== 0) {
            throw new Error("INVALID_COMPRESSION_METHOD");
        };

        const compressed = data.subarray(field.offset + 1);
        const text = this.decodeLatin1(
            this.decompress(compressed, maxOutputLength)
        );

        return {keyword, compressionMethod, text};
    };
    static writeZTXT(keyword, text, level = -1) {
        this.validateKeyword(keyword);

        const compressed = this.compress(
            this.encodeLatin1(text), level
        );

        return Buffer.concat([
            this.encodeLatin1(keyword),
            Buffer.from([0,0]),
            compressed
        ]);
    };

    /** @ITXT */
    static readITXT(data, maxOutputLength) {
        const keywordField = this.readNullField(data);

        const keyword = this.decodeLatin1(keywordField.data);
        this.validateKeyword(keyword);

        let offset = keywordField.offset;

        safety.isMinLen(data, offset + 2);

        const compressionFlag = data[offset++];
        const compressionMethod = data[offset++];

        this.validateInteger(compressionFlag, 0, 1);

        if (compressionFlag === 1 && compressionMethod !== 0) {
            throw new Error("INVALID_COMPRESSION_METHOD");
        };

        const languageField = this.readNullField(data, offset);
        offset = languageField.offset;

        const languageTag = this.decodeLatin1(languageField.data);
        this.validateLanguageTag(languageTag);

        const translatedField = this.readNullField(data, offset);
        offset = translatedField.offset;

        const translatedKeyword = this.decodeUTF8(translatedField.data);

        let textData = data.subarray(offset);

        if (compressionFlag === 1) {
            textData = this.decompress(
                textData,
                maxOutputLength
            );
        };

        return {
            keyword,
            compressionFlag,
            compressionMethod,
            languageTag,
            translatedKeyword,
            text: this.decodeUTF8(textData)
        };
    };
    static writeITXT({
        keyword,
        text,
        compressed = false,
        languageTag = "",
        translatedKeyword = "",
        level = -1
    }) {
        this.validateKeyword(keyword);
        this.validateLanguageTag(languageTag);
        safety.isBool(compressed);

        let textData = this.encodeUTF8(text);

        if (compressed) {
            textData = this.compress(textData, level);
        };

        return Buffer.concat([
            this.encodeLatin1(keyword),
            Buffer.from([0, Number(compressed), 0]),
            this.encodeLatin1(languageTag),
            Buffer.from([0]),
            this.encodeUTF8(translatedKeyword),
            Buffer.from([0]),
            textData
        ]);
    };

    /** @GAMA */
    static readGAMA(data) {
        const {gamma} = this.readFields(data, this.CHUNK_FIELDS.GAMA);

        if (gamma === 0) {
            throw new Error("INVALID_GAMMA");
        };

        return gamma;
    };
    static writeGAMA(gamma) {
        this.validateInteger(gamma, 1, 0xffffffff);

        return this.writeFields(
            {gamma},
            this.CHUNK_FIELDS.GAMA
        );
    };

    /** @CHRM */
    static readCHRM(data) {
        return this.readFields(data, this.CHUNK_FIELDS.CHRM);
    };
    static writeCHRM(values) {
        return this.writeFields(values, this.CHUNK_FIELDS.CHRM);
    };

    /** @SRGB */
    static readSRGB(data) {
        safety.isBuf(data);
        safety.isLen(data, 1);

        this.validateInteger(data[0], 0, 3);

        return data[0];
    };
    static writeSRGB(renderingIntent) {
        this.validateInteger(renderingIntent, 0, 3);

        return Buffer.from([renderingIntent]);
    };

    /** @ICCP */
    static readICCP(data, maxOutputLength) {
        const field = this.readNullField(data);

        const name = this.decodeLatin1(field.data);
        this.validateKeyword(name);

        safety.isMinLen(data, field.offset + 2);

        const compressionMethod = data[field.offset];

        if (compressionMethod !== 0) {
            throw new Error("INVALID_COMPRESSION_METHOD");
        };

        const profile = this.decompress(
            data.subarray(field.offset + 1),
            maxOutputLength
        );

        return {
            name,
            compressionMethod,
            profile
        };
    };
    static writeICCP(name, profile, level = -1) {
        this.validateKeyword(name);
        safety.isBuf(profile);
        safety.isMinLen(profile, 1);

        return Buffer.concat([
            this.encodeLatin1(name),
            Buffer.from([0,0]),
            this.compress(profile, level)
        ]);
    };

    /** @SBIT */
    static validateSBIT(data, colorType, bitDepth) {
        safety.isBuf(data);
        this.validateBitDepth(colorType, bitDepth);

        const channels = colorType === 3
            ? 3
            : this.getChannels(colorType);

        const max = colorType === 3 ? 8 : bitDepth;

        safety.isLen(data, channels);

        for (const value of data) {
            this.validateInteger(value, 1, max);
        };
    };
    static readSBIT(data, colorType, bitDepth) {
        this.validateSBIT(data, colorType, bitDepth);

        return Array.from(data);
    };
    static writeSBIT(samples, colorType, bitDepth) {
        const data = this.packSamples(samples, 8);

        this.validateSBIT(data, colorType, bitDepth);

        return data;
    };

    /** @CICP */
    static validateCICP(values) {
        this.validateInteger(values.colorPrimaries, 0, 255);
        this.validateInteger(values.transferFunction, 0, 255);

        if (values.matrixCoefficients !== 0) {
            throw new Error("INVALID_MATRIX_COEFFICIENTS");
        };

        this.validateInteger(values.videoFullRangeFlag, 0, 1);
    };
    static readCICP(data) {
        const values = this.readFields(data, this.CHUNK_FIELDS.CICP);

        this.validateCICP(values);

        return values;
    };
    static writeCICP(values) {
        this.validateCICP(values);

        return this.writeFields(values, this.CHUNK_FIELDS.CICP);
    };

    /** @MDCV */
    static readMDCV(data) {
        return this.readFields(data, this.CHUNK_FIELDS.MDCV);
    };
    static writeMDCV(values) {
        return this.writeFields(values, this.CHUNK_FIELDS.MDCV);
    };

    /** @CLLI */
    static readCLLI(data) {
        return this.readFields(data, this.CHUNK_FIELDS.CLLI);
    };
    static writeCLLI(values) {
        return this.writeFields(values, this.CHUNK_FIELDS.CLLI);
    };

    /** @BKGD */
    static readBKGD(data, colorType, bitDepth, paletteLength) {
        safety.isBuf(data);
        this.validateBitDepth(colorType, bitDepth);

        // INDEXED BACKGROUND
        if (colorType === 3) {
            safety.isLen(data, 1);

            this.validatePaletteLength(
                paletteLength, colorType, bitDepth
            );

            this.validateInteger(data[0], 0, paletteLength - 1);

            return [data[0]];
        };

        // GRAYSCALE / RGB BACKGROUND
        const channels = colorType === 0 || colorType === 4
            ? 1
            : 3;

        const mask = this.getMaxSampleValue(bitDepth);

        return Array.from(
            this.unpackSamples(data, 16, channels),
            sample => sample & mask
        );
    };
    static writeBKGD(samples, colorType, bitDepth, paletteLength) {
        this.validateBitDepth(colorType, bitDepth);

        if (
            !Array.isArray(samples) &&
            !(samples instanceof Uint8Array) &&
            !(samples instanceof Uint16Array)
        ) {
            throw new TypeError("INVALID_SAMPLES");
        };

        // INDEXED BACKGROUND
        if (colorType === 3) {
            safety.isLen(samples, 1);

            this.validatePaletteLength(
                paletteLength, colorType, bitDepth
            );

            this.validateInteger(samples[0], 0, paletteLength - 1);

            return this.packSamples(samples, 8);
        };

        // GRAYSCALE / RGB BACKGROUND
        const channels = colorType === 0 || colorType === 4
            ? 1
            : 3;

        safety.isLen(samples, channels);

        const max = this.getMaxSampleValue(bitDepth);

        for (const sample of samples) {
            this.validateInteger(sample, 0, max);
        };

        return this.packSamples(samples, 16);
    };

    /** @HIST */
    static readHIST(data, paletteLength) {
        this.validateInteger(paletteLength, 1, 256);

        return Array.from(
            this.unpackSamples(data, 16, paletteLength)
        );
    };
    static writeHIST(frequencies, paletteLength) {
        this.validateInteger(paletteLength, 1, 256);
        safety.isLen(frequencies, paletteLength);

        return this.packSamples(frequencies, 16);
    };

    /** @PHYS */
    static readPHYS(data) {
        const values = this.readFields(data, this.CHUNK_FIELDS.PHYS);

        this.validateInteger(values.unit, 0, 1);

        return values;
    };
    static writePHYS(values) {
        this.validateInteger(values.unit, 0, 1);

        return this.writeFields(values, this.CHUNK_FIELDS.PHYS);
    };

    /** @SPLT */
    static readSPLT(data) {
        const field = this.readNullField(data);

        const name = this.decodeLatin1(field.data);
        this.validateKeyword(name);

        safety.isMinLen(data, field.offset + 1);

        const bitDepth = data[field.offset];

        if (bitDepth !== 8 && bitDepth !== 16) {
            throw new Error("INVALID_SPLT_BIT_DEPTH");
        };

        const sampleBytes = bitDepth / 8;
        const entryLength = sampleBytes * 4 + 2;
        const payload = data.subarray(field.offset + 1);

        if (payload.length % entryLength !== 0) {
            throw new Error("INVALID_SPLT_LENGTH");
        };

        const entries = [];
        let previousFrequency = Infinity;

        for (let i = 0; i < payload.length; i += entryLength) {

            const rgba = this.unpackSamples(
                payload.subarray(i, i + sampleBytes * 4),
                bitDepth,
                4
            );

            const frequency = payload.readUInt16BE(
                i + sampleBytes * 4
            );

            if (frequency > previousFrequency) {
                throw new Error("INVALID_SPLT_FREQUENCY_ORDER");
            };

            entries.push([...rgba, frequency]);

            previousFrequency = frequency;
        };

        return {name, bitDepth, entries};
    };
    static writeSPLT(name, bitDepth, entries) {
        this.validateKeyword(name);

        if (bitDepth !== 8 && bitDepth !== 16) {
            throw new Error("INVALID_SPLT_BIT_DEPTH");
        };

        if (!Array.isArray(entries)) {
            throw new TypeError("INVALID_SPLT_ENTRIES");
        };

        const buffers = [
            this.encodeLatin1(name),
            Buffer.from([0, bitDepth])
        ];

        let previousFrequency = Infinity;

        for (const entry of entries) {

            if (!Array.isArray(entry)) {
                throw new TypeError("INVALID_SPLT_ENTRY");
            };

            safety.isLen(entry, 5);

            const [r,g,b,a,frequency] = entry;

            this.validateInteger(frequency, 0, 65535);

            if (frequency > previousFrequency) {
                throw new Error("INVALID_SPLT_FREQUENCY_ORDER");
            };

            buffers.push(
                this.packSamples([r,g,b,a], bitDepth),
                this.packSamples([frequency], 16)
            );

            previousFrequency = frequency;
        };

        return Buffer.concat(buffers);
    };

    /** @EXIF */
    static validateEXIF(data) {
        safety.isBuf(data);
        safety.isMinLen(data, 8);

        const byteOrder = data.subarray(0, 2).toString("latin1");

        if (byteOrder === "II") {
            if (data.readUInt16LE(2) !== 42) {
                throw new Error("INVALID_EXIF_HEADER");
            };
        } else if (byteOrder === "MM") {
            if (data.readUInt16BE(2) !== 42) {
                throw new Error("INVALID_EXIF_HEADER");
            };
        } else {
            throw new Error("INVALID_EXIF_BYTE_ORDER");
        };
    };
    static readEXIF(data) {
        this.validateEXIF(data);

        return Buffer.from(data);
    };
    static writeEXIF(data) {
        this.validateEXIF(data);

        return Buffer.from(data);
    };

    /** @TIME */
    static validateTIME(values) {
        this.validateInteger(values.year,   0, 65535);
        this.validateInteger(values.month,  1, 12);
        this.validateInteger(values.day,    1, 31);
        this.validateInteger(values.hour,   0, 23);
        this.validateInteger(values.minute, 0, 59);
        this.validateInteger(values.second, 0, 60);

        const {year, month, day} = values;

        const leapYear =
            year % 4 === 0 &&
            (year % 100 !== 0 || year % 400 === 0);

        const days = [
            31, leapYear ? 29 : 28, 31, 30,
            31, 30, 31, 31,
            30, 31, 30, 31
        ];

        if (day > days[month - 1]) {
            throw new Error("INVALID_DAY");
        };
    };
    static readTIME(data) {
        const values = this.readFields(data, this.CHUNK_FIELDS.TIME);

        this.validateTIME(values);

        return values;
    };
    static writeTIME(values) {
        this.validateTIME(values);

        return this.writeFields(values, this.CHUNK_FIELDS.TIME);
    };

    /** @OFFS */
    static readOFFS(data) {
        const values = this.readFields(data, this.CHUNK_FIELDS.OFFS);

        this.validateInteger(values.unit, 0, 1);

        return values;
    };
    static writeOFFS(values) {
        this.validateInteger(values.unit, 0, 1);

        return this.writeFields(values, this.CHUNK_FIELDS.OFFS);
    };

    /** @PCAL */
    static PCAL_PARAMETER_COUNTS = Object.freeze([2,3,3,4]);
    static validatePCAL({
        name,
        x0,
        x1,
        equationType,
        unit,
        parameters
    }) {
        this.validateKeyword(name);

        this.validateInteger(x0, -0x80000000, 0x7fffffff);
        this.validateInteger(x1, -0x80000000, 0x7fffffff);

        if (x0 === x1) {
            throw new Error("INVALID_CALIBRATION_RANGE");
        };

        this.validateInteger(equationType, 0, 3);

        safety.isStr(unit);

        if (/[^\x20-\x7e\xa1-\xff]/.test(unit)) {
            throw new Error("INVALID_CALIBRATION_UNIT");
        };

        if (!Array.isArray(parameters)) {
            throw new TypeError("INVALID_CALIBRATION_PARAMETERS");
        };

        safety.isLen(
            parameters,
            this.PCAL_PARAMETER_COUNTS[equationType]
        );

        for (const parameter of parameters) {
            this.validateDecimalString(parameter);
        };
    };
    static readPCAL(data) {
        const field = this.readNullField(data);

        const name = this.decodeLatin1(field.data);
        let offset = field.offset;

        safety.isMinLen(data, offset + 10);

        const x0 = data.readInt32BE(offset);
        const x1 = data.readInt32BE(offset + 4);
        const equationType = data[offset + 8];
        const parameterCount = data[offset + 9];

        offset += 10;

        this.validateInteger(equationType, 0, 3);

        if (parameterCount !== this.PCAL_PARAMETER_COUNTS[equationType]) {
            throw new Error("INVALID_PARAMETER_COUNT");
        };

        const unitField = this.readNullField(data, offset);
        const unit = this.decodeLatin1(unitField.data);

        offset = unitField.offset;

        const parameters = data.subarray(offset)
            .toString("latin1")
            .split("\0");

        const values = {
            name,
            x0,
            x1,
            equationType,
            unit,
            parameters
        };

        this.validatePCAL(values);

        return values;
    };
    static writePCAL(values) {
        this.validatePCAL(values);

        const {
            name,
            x0,
            x1,
            equationType,
            unit,
            parameters
        } = values;

        const header = Buffer.alloc(10);

        header.writeInt32BE(x0, 0);
        header.writeInt32BE(x1, 4);

        header[8] = equationType;
        header[9] = parameters.length;

        return Buffer.concat([
            this.encodeLatin1(name),
            Buffer.from([0]),
            header,
            this.encodeLatin1(unit),
            Buffer.from([0]),
            Buffer.from(parameters.join("\0"), "ascii")
        ]);
    };

    /** @SCAL */
    static readSCAL(data) {
        safety.isBuf(data);
        safety.isMinLen(data, 4);

        const unit = data[0];

        this.validateInteger(unit, 1, 2);

        const field = this.readNullField(data, 1);

        const pixelWidth = this.decodeLatin1(field.data);
        const pixelHeight = this.decodeLatin1(
            data.subarray(field.offset)
        );

        this.validateDecimalString(pixelWidth, true);
        this.validateDecimalString(pixelHeight, true);

        return {
            unit,
            pixelWidth,
            pixelHeight
        };
    };
    static writeSCAL(unit, pixelWidth, pixelHeight) {
        this.validateInteger(unit, 1, 2);

        this.validateDecimalString(pixelWidth, true);
        this.validateDecimalString(pixelHeight, true);

        return Buffer.concat([
            Buffer.from([unit]),
            Buffer.from(pixelWidth, "ascii"),
            Buffer.from([0]),
            Buffer.from(pixelHeight, "ascii")
        ]);
    };

    /** @STER */
    static readSTER(data) {
        safety.isBuf(data);
        safety.isLen(data, 1);

        this.validateInteger(data[0], 0, 1);

        return data[0];
    };
    static writeSTER(mode) {
        this.validateInteger(mode, 0, 1);

        return Buffer.from([mode]);
    };
    static getStereoWidth(subimageWidth) {
        this.validateDimensions(subimageWidth, 1);

        const padding = (8 - subimageWidth % 8) % 8;
        const width = subimageWidth * 2 + padding;

        this.validateDimensions(width, 1);

        return {width, padding};
    };
    static getStereoSubimageWidth(width) {
        this.validateDimensions(width, 1);

        const padding = (16 - width % 16) % 16;

        if (padding > 7) {
            throw new Error("INVALID_STEREO_WIDTH");
        };

        const subimageWidth = (width - padding) / 2;

        this.validateDimensions(subimageWidth, 1);

        return {subimageWidth, padding};
    };

    /** @GIFG */
    static readGIFG(data) {
        const values = this.readFields(data, this.CHUNK_FIELDS.GIFG);

        this.validateInteger(values.disposalMethod, 0, 7);
        this.validateInteger(values.userInputFlag, 0, 1);

        return values;
    };
    static writeGIFG(values) {
        this.validateInteger(values.disposalMethod, 0, 7);
        this.validateInteger(values.userInputFlag, 0, 1);

        return this.writeFields(values, this.CHUNK_FIELDS.GIFG);
    };

    /** @GIFX */
    static readGIFX(data) {
        safety.isBuf(data);
        safety.isMinLen(data, 11);

        const identifier = data.subarray(0, 8).toString("latin1");

        if (/[^\x20-\x7e]/.test(identifier)) {
            throw new Error("INVALID_GIF_IDENTIFIER");
        };

        return {
            identifier,
            authenticationCode: Buffer.from(data.subarray(8, 11)),
            applicationData: Buffer.from(data.subarray(11))
        };
    };
    static writeGIFX(identifier, authenticationCode, applicationData) {
        safety.isStr(identifier);
        safety.isLen(identifier, 8);
        safety.isBuf(authenticationCode);
        safety.isLen(authenticationCode, 3);
        safety.isBuf(applicationData);

        if (/[^\x20-\x7e]/.test(identifier)) {
            throw new Error("INVALID_GIF_IDENTIFIER");
        };

        return Buffer.concat([
            Buffer.from(identifier, "ascii"),
            authenticationCode,
            applicationData
        ]);
    };

    /** @GIFT */
    // Deprecated GIF plain-text extension.
    static readGIFT(data) {
        safety.isBuf(data);
        safety.isMinLen(data, 24);

        const values = this.readFields(
            data.subarray(0, 24),
            this.CHUNK_FIELDS.GIFT
        );

        return {
            ...values,
            textData: Buffer.from(data.subarray(24))
        };
    };
    static writeGIFT(values) {
        safety.isBuf(values.textData);

        const header = this.writeFields(
            values,
            this.CHUNK_FIELDS.GIFT
        );

        return Buffer.concat([
            header,
            values.textData
        ]);
    };

    /** @FRAC */
    // No finalized public payload format.
    static readFRAC(data) {
        safety.isBuf(data);

        return Buffer.from(data);
    };
    static writeFRAC(data) {
        safety.isBuf(data);

        return Buffer.from(data);
    };

    /** @DSIG */
    // Raw digital-signature payload.
    static readDSIG(data) {
        safety.isBuf(data);

        return Buffer.from(data);
    };
    static writeDSIG(data) {
        safety.isBuf(data);

        return Buffer.from(data);
    };

    /** @APNG_CONSTANTS */
    static DisposeOp = Object.freeze({
        NONE:       0,
        BACKGROUND: 1,
        PREVIOUS:   2
    });
    static BlendOp = Object.freeze({
        SOURCE: 0,
        OVER:   1
    });

    /** @ACTL */
    static readACTL(data) {
        const values = this.readFields(data, this.CHUNK_FIELDS.ACTL);

        if (values.numFrames === 0) {
            throw new Error("INVALID_FRAME_COUNT");
        };

        return values;
    };
    static writeACTL(numFrames, numPlays = 0) {
        this.validateInteger(numFrames, 1, 0xffffffff);
        this.validateInteger(numPlays, 0, 0xffffffff);

        return this.writeFields(
            {numFrames, numPlays},
            this.CHUNK_FIELDS.ACTL
        );
    };

    /** @FCTL */
    static validateFCTL(values, ihdr) {
        this.validateDimensions(values.width, values.height);

        this.validateInteger(values.sequenceNumber, 0, 0xffffffff);
        this.validateInteger(values.xOffset, 0, 0xffffffff);
        this.validateInteger(values.yOffset, 0, 0xffffffff);

        this.validateInteger(values.delayNum, 0, 65535);
        this.validateInteger(values.delayDen, 0, 65535);

        this.validateInteger(values.disposeOp, 0, 2);
        this.validateInteger(values.blendOp, 0, 1);

        if (ihdr !== undefined) {

            this.validateDimensions(ihdr.width, ihdr.height);

            if (
                values.xOffset + values.width > ihdr.width ||
                values.yOffset + values.height > ihdr.height
            ) {
                throw new Error("INVALID_FRAME_BOUNDS");
            };
        };
    };
    static readFCTL(data, ihdr) {
        const values = this.readFields(data, this.CHUNK_FIELDS.FCTL);

        this.validateFCTL(values, ihdr);

        return values;
    };
    static writeFCTL(values, ihdr) {
        this.validateFCTL(values, ihdr);

        return this.writeFields(values, this.CHUNK_FIELDS.FCTL);
    };
    static getFrameDelay(delayNum, delayDen) {
        this.validateInteger(delayNum, 0, 65535);
        this.validateInteger(delayDen, 0, 65535);

        return delayNum / (delayDen === 0 ? 100 : delayDen);
    };

    /** @FDAT */
    static readFDAT(data) {
        safety.isBuf(data);
        safety.isMinLen(data, 4);

        return {
            sequenceNumber: data.readUInt32BE(0),
            frameData: Buffer.from(data.subarray(4))
        };
    };
    static writeFDAT(sequenceNumber, frameData) {
        safety.isBuf(frameData);
        safety.isMaxLen(frameData, 0x7fffffff - 4);

        this.validateInteger(sequenceNumber, 0, 0xffffffff);

        const header = Buffer.alloc(4);

        header.writeUInt32BE(sequenceNumber);

        return Buffer.concat([
            header,
            frameData
        ]);
    };

    /** @CHUNK_REGISTRY */
    static ChunkType = Object.freeze({

        // CRITICAL
        IHDR: "IHDR",
        PLTE: "PLTE",
        IDAT: "IDAT",
        IEND: "IEND",

        // TRANSPARENCY
        TRNS: "tRNS",

        // COLOR SPACE
        CHRM: "cHRM",
        GAMA: "gAMA",
        ICCP: "iCCP",
        SBIT: "sBIT",
        SRGB: "sRGB",
        CICP: "cICP",

        // HDR
        MDCV: "mDCV",
        CLLI: "cLLI",

        // TEXT
        TEXT: "tEXt",
        ZTXT: "zTXt",
        ITXT: "iTXt",

        // MISCELLANEOUS
        BKGD: "bKGD",
        HIST: "hIST",
        PHYS: "pHYs",
        SPLT: "sPLT",
        EXIF: "eXIf",
        TIME: "tIME",

        // EXTENSIONS
        OFFS: "oFFs",
        PCAL: "pCAL",
        SCAL: "sCAL",
        STER: "sTER",
        GIFG: "gIFg",
        GIFX: "gIFx",
        GIFT: "gIFt",
        FRAC: "fRAc",
        DSIG: "dSIG",

        // ANIMATION
        ACTL: "acTL",
        FCTL: "fcTL",
        FDAT: "fdAT"

    });

    /** @MEMORY */
    static DEFAULT_MEMORY_LIMIT = 256 * 1024 ** 2;
    static validateAllocation(bytes, maxBytes = this.DEFAULT_MEMORY_LIMIT) {
        this.validateInteger(maxBytes, 1, Number.MAX_SAFE_INTEGER);
        this.validateInteger(bytes, 0, Number.MAX_SAFE_INTEGER);

        if (bytes > maxBytes) {
            throw new Error("MEMORY_LIMIT_EXCEEDED");
        };
    };
    static allocateSamples(count, maxBytes = this.DEFAULT_MEMORY_LIMIT) {
        this.validateInteger(count, 0, Math.floor(Number.MAX_SAFE_INTEGER / 2));

        this.validateAllocation(count * 2, maxBytes);

        return new Uint16Array(count);
    };
    static validateSampleArray(samples, width, height, channels) {
        if (!(samples instanceof Uint16Array)) {
            throw new TypeError("INVALID_SAMPLES");
        };

        safety.isLen(
            samples,
            this.getImageSampleCount(width, height, channels)
        );
    };

    /** @SCANLINE_SERIALIZATION */
    static readScanline(data, offset, scanlineLength) {
        safety.isBuf(data);

        this.validateInteger(offset, 0, data.length);
        this.validateInteger(scanlineLength, 1, Number.MAX_SAFE_INTEGER);

        if (scanlineLength > data.length - offset - 1) {
            throw new Error("TRUNCATED_SCANLINE");
        };

        const type = data[offset];

        this.validateFilterType(type);

        const end = offset + scanlineLength + 1;

        return {
            type,
            data: data.subarray(offset + 1, end),
            offset: end
        };
    };
    static writeScanline(data, type) {
        safety.isBuf(data);
        safety.isMinLen(data, 1);

        this.validateFilterType(type);

        return Buffer.concat([
            Buffer.from([type]),
            data
        ]);
    };

    /** @PASS_DECODING */
    static readPass(
        data,
        offset,
        width,
        height,
        colorType,
        bitDepth,
        maxBytes = this.DEFAULT_MEMORY_LIMIT
    ) {
        safety.isBuf(data);

        this.validateInteger(offset, 0, data.length);
        this.validateInteger(width, 0, 0x7fffffff);
        this.validateInteger(height, 0, 0x7fffffff);
        this.validateBitDepth(colorType, bitDepth);

        // EMPTY ADAM7 PASS
        if (width === 0 || height === 0) {
            return {
                samples: new Uint16Array(0),
                offset
            };
        };

        const channels = this.getChannels(colorType);
        const bpp = this.getBytesPerPixel(colorType, bitDepth);

        const scanlineLength = this.getScanlineLength(
            width,
            colorType,
            bitDepth
        );

        const samplesPerLine = width * channels;

        const expectedLength = (scanlineLength + 1) * height;

        if (
            !Number.isSafeInteger(expectedLength) ||
            expectedLength > data.length - offset
        ) {
            throw new Error("TRUNCATED_PASS");
        };

        const samples = this.allocateSamples(
            this.getImageSampleCount(width, height, channels),
            maxBytes
        );

        let previous = null;

        for (let y = 0; y < height; y++) {

            // READ FILTER BYTE AND FILTERED SCANLINE
            const scanline = this.readScanline(
                data,
                offset,
                scanlineLength
            );

            offset = scanline.offset;

            // REVERSE FILTER
            const raw = this.unfilter(
                scanline.data,
                previous,
                bpp,
                scanline.type
            );

            // UNPACK PIXEL SAMPLES
            const unpacked = this.unpackSamples(
                raw,
                bitDepth,
                samplesPerLine
            );

            samples.set(unpacked, y * samplesPerLine);

            previous = raw;
        };

        return {samples, offset};
    };

    /** @PASS_ENCODING */
    static writePass(
        samples,
        width,
        height,
        colorType,
        bitDepth,
        filterType = null,
        maxBytes = this.DEFAULT_MEMORY_LIMIT
    ) {
        this.validateInteger(width, 0, 0x7fffffff);
        this.validateInteger(height, 0, 0x7fffffff);
        this.validateBitDepth(colorType, bitDepth);

        if (!(samples instanceof Uint16Array)) {
            throw new TypeError("INVALID_SAMPLES");
        };

        if (filterType !== null) {
            this.validateFilterType(filterType);
        };

        // EMPTY ADAM7 PASS
        if (width === 0 || height === 0) {
            safety.isLen(samples, 0);

            return Buffer.alloc(0);
        };

        const channels = this.getChannels(colorType);
        const bpp = this.getBytesPerPixel(colorType, bitDepth);

        this.validateSampleArray(samples, width, height, channels);

        const scanlineLength = this.getScanlineLength(
            width,
            colorType,
            bitDepth
        );

        const length = (scanlineLength + 1) * height;

        this.validateAllocation(length, maxBytes);

        const result = Buffer.alloc(length);
        const samplesPerLine = width * channels;

        let previous = null;
        let offset = 0;

        for (let y = 0; y < height; y++) {

            const row = samples.subarray(
                y * samplesPerLine,
                (y + 1) * samplesPerLine
            );

            // PACK SAMPLES
            const raw = this.packSamples(row, bitDepth);

            // SELECT OR APPLY FILTER
            const filtered = filterType === null
                ? this.selectFilter(raw, previous, bpp)
                : {
                    type: filterType,
                    data: this.filter(
                        raw, previous, bpp, filterType
                    )
                };

            // WRITE FILTER BYTE
            result[offset++] = filtered.type;

            // WRITE FILTERED SCANLINE
            filtered.data.copy(result, offset);

            offset += scanlineLength;
            previous = raw;
        };

        return result;
    };

    /** @SAMPLE_CONVERSION */
    static scaleSample(sample, fromBitDepth, toBitDepth) {
        const fromMax = this.getMaxSampleValue(fromBitDepth);
        const toMax = this.getMaxSampleValue(toBitDepth);

        this.validateInteger(sample, 0, fromMax);

        return Math.round(sample * toMax / fromMax);
    };
    static grayscale(r, g, b) {
        return Math.round(
            0.2126 * r +
            0.7152 * g +
            0.0722 * b
        );
    };
    static convertSampleDepth(samples, fromBitDepth, toBitDepth) {
        if (!(samples instanceof Uint16Array)) {
            throw new TypeError("INVALID_SAMPLES");
        };

        const fromMax = this.getMaxSampleValue(fromBitDepth);
        const toMax = this.getMaxSampleValue(toBitDepth);

        const result = this.allocateSamples(samples.length);

        for (let i = 0; i < samples.length; i++) {
            this.validateInteger(samples[i], 0, fromMax);

            result[i] = Math.round(
                samples[i] * toMax / fromMax
            );
        };

        return result;
    };

    /** @RGBA_VALIDATION */
    static validateRGBADepth(bitDepth) {
        if (bitDepth !== 8 && bitDepth !== 16) {
            throw new Error("INVALID_RGBA_BIT_DEPTH");
        };
    };
    static validateRGBASamples(samples, bitDepth) {
        this.validateRGBADepth(bitDepth);

        if (!(samples instanceof Uint16Array)) {
            throw new TypeError("INVALID_SAMPLES");
        };

        if (samples.length % 4 !== 0) {
            throw new Error("INVALID_RGBA_LENGTH");
        };

        const max = this.getMaxSampleValue(bitDepth);

        for (const sample of samples) {
            if (sample > max) {
                throw new Error("INVALID_SAMPLE_VALUE");
            };
        };
    };

    /** @RGBA_CONVERSION */
    static samplesToRGBA(
        samples,
        colorType,
        bitDepth,
        {
            palette = [],
            transparency = [],
            outputBitDepth = 16,
            maxBytes = this.DEFAULT_MEMORY_LIMIT
        } = {}
    ) {
        this.validateBitDepth(colorType, bitDepth);
        this.validateRGBADepth(outputBitDepth);

        if (!(samples instanceof Uint16Array)) {
            throw new TypeError("INVALID_SAMPLES");
        };

        const channels = this.getChannels(colorType);
        const sourceMax = this.getMaxSampleValue(bitDepth);
        const outputMax = this.getMaxSampleValue(outputBitDepth);

        if (samples.length % channels !== 0) {
            throw new Error("INVALID_SAMPLE_COUNT");
        };

        for (const sample of samples) {
            if (sample > sourceMax) {
                throw new Error("INVALID_SAMPLE_VALUE");
            };
        };

        if (colorType === 3) {
            this.writePLTE(palette, colorType, bitDepth);

            this.writeTRNS(
                transparency,
                colorType,
                bitDepth,
                palette.length
            );
        } else if (transparency.length > 0) {
            this.writeTRNS(transparency, colorType, bitDepth);
        };

        const pixelCount = samples.length / channels;

        const result = this.allocateSamples(
            pixelCount * 4,
            maxBytes
        );

        const scale = value => Math.round(
            value * outputMax / sourceMax
        );

        const scalePalette = value => Math.round(
            value * outputMax / 255
        );

        let offset = 0;

        for (let i = 0; i < samples.length; i += channels) {

            let r, g, b, a;

            switch (colorType) {

                // GRAYSCALE
                case 0: {
                    r = g = b = scale(samples[i]);

                    a = transparency.length &&
                        samples[i] === transparency[0]
                        ? 0
                        : outputMax;

                    break;
                };

                // RGB
                case 2: {
                    r = scale(samples[i]);
                    g = scale(samples[i + 1]);
                    b = scale(samples[i + 2]);

                    a = transparency.length &&
                        samples[i]     === transparency[0] &&
                        samples[i + 1] === transparency[1] &&
                        samples[i + 2] === transparency[2]
                        ? 0
                        : outputMax;

                    break;
                };

                // INDEXED
                case 3: {
                    const entry = this.getPaletteEntry(
                        palette,
                        samples[i],
                        transparency
                    );

                    [r,g,b,a] = entry.map(scalePalette);

                    break;
                };

                // GRAYSCALE + ALPHA
                case 4: {
                    r = g = b = scale(samples[i]);
                    a = scale(samples[i + 1]);

                    break;
                };

                // RGBA
                case 6: {
                    r = scale(samples[i]);
                    g = scale(samples[i + 1]);
                    b = scale(samples[i + 2]);
                    a = scale(samples[i + 3]);

                    break;
                };

            };

            result[offset++] = r;
            result[offset++] = g;
            result[offset++] = b;
            result[offset++] = a;
        };

        return result;
    };
    static rgbaToSamples(
        rgba,
        colorType,
        bitDepth,
        {
            inputBitDepth = 16,
            palette = [],
            transparency = [],
            allowLossy = false,
            maxBytes = this.DEFAULT_MEMORY_LIMIT
        } = {}
    ) {
        this.validateRGBASamples(rgba, inputBitDepth);
        this.validateBitDepth(colorType, bitDepth);

        safety.isBool(allowLossy);

        const sourceMax = this.getMaxSampleValue(inputBitDepth);
        const targetMax = this.getMaxSampleValue(bitDepth);
        const channels = this.getChannels(colorType);

        if (colorType === 3) {
            this.writePLTE(palette, colorType, bitDepth);

            this.writeTRNS(
                transparency,
                colorType,
                bitDepth,
                palette.length
            );

        } else if (transparency.length > 0) {
            this.writeTRNS(transparency, colorType, bitDepth);
        };

        const result = this.allocateSamples(
            rgba.length / 4 * channels,
            maxBytes
        );

        const scale = value => Math.round(
            value * targetMax / sourceMax
        );

        const restore = value => Math.round(
            value * sourceMax / targetMax
        );

        // CONVERT PALETTE INTO SOURCE SAMPLE DEPTH
        const sourcePalette = colorType === 3
            ? palette.map((_, i) =>
                this.getPaletteEntry(palette, i, transparency).map(
                    value => Math.round(value * sourceMax / 255)
                )
            )
            : [];

        let offset = 0;

        for (let i = 0; i < rgba.length; i += 4) {

            const r = rgba[i];
            const g = rgba[i + 1];
            const b = rgba[i + 2];
            const a = rgba[i + 3];

            let converted;
            let reconstructed;

            switch (colorType) {

                case 0: {
                    const gray = scale(this.grayscale(r,g,b));

                    converted = [gray];

                    const value = restore(gray);

                    const alpha = transparency.length &&
                        gray === transparency[0]
                        ? 0
                        : sourceMax;

                    reconstructed = [value,value,value,alpha];

                    break;
                };

                case 2: {
                    converted = [scale(r),scale(g),scale(b)];

                    const alpha = transparency.length &&
                        converted[0] === transparency[0] &&
                        converted[1] === transparency[1] &&
                        converted[2] === transparency[2]
                        ? 0
                        : sourceMax;

                    reconstructed = [
                        ...converted.map(restore),
                        alpha
                    ];

                    break;
                };

                case 3: {
                    const index = this.findNearestColor(
                        [r,g,b,a],
                        sourcePalette
                    );

                    converted = [index];
                    reconstructed = sourcePalette[index];

                    break;
                };

                case 4: {
                    const gray = scale(this.grayscale(r,g,b));
                    const alpha = scale(a);

                    converted = [gray,alpha];

                    const value = restore(gray);

                    reconstructed = [
                        value,value,value,restore(alpha)
                    ];

                    break;
                };

                case 6: {
                    converted = [
                        scale(r),scale(g),scale(b),scale(a)
                    ];

                    reconstructed = converted.map(restore);

                    break;
                };

            };

            if (
                !allowLossy &&
                (
                    reconstructed[0] !== r ||
                    reconstructed[1] !== g ||
                    reconstructed[2] !== b ||
                    reconstructed[3] !== a
                )
            ) {
                throw new Error("LOSSY_CONVERSION_NOT_ALLOWED");
            };

            result.set(converted, offset);

            offset += channels;
        };

        return result;
    };

    /** @COLOR_DISTANCE */
    static colorDistance(a, b) {
        safety.isLen(a, 4);
        safety.isLen(b, 4);

        let distance = 0;

        for (let i = 0; i < 4; i++) {
            distance += (a[i] - b[i]) ** 2;
        };

        return distance;
    };
    static findNearestColor(color, palette) {
        if (!Array.isArray(palette) || palette.length === 0) {
            throw new Error("INVALID_PALETTE");
        };

        let bestIndex = 0;
        let bestDistance = Infinity;

        for (let i = 0; i < palette.length; i++) {

            const distance = this.colorDistance(
                color,
                palette[i]
            );

            if (distance < bestDistance) {
                bestDistance = distance;
                bestIndex = i;
            };

            if (distance === 0) {
                break;
            };
        };

        return bestIndex;
    };

    /** @PALETTE_GENERATION */
    static generatePalette(
        rgba,
        inputBitDepth = 16,
        maxColors = 256,
        maxBytes = this.DEFAULT_MEMORY_LIMIT
    ) {
        this.validateRGBASamples(rgba, inputBitDepth);
        this.validateInteger(maxColors, 1, 256);

        const sourceMax = this.getMaxSampleValue(inputBitDepth);

        const palette = [];
        const transparency = [];
        const lookup = new Map();

        const indices = this.allocateSamples(
            rgba.length / 4,
            maxBytes
        );

        for (let i = 0; i < rgba.length; i += 4) {

            const color = [];

            for (let c = 0; c < 4; c++) {

                const original = rgba[i + c];
                const sample = Math.round(original * 255 / sourceMax);

                if (Math.round(sample * sourceMax / 255) !== original) {
                    throw new Error("LOSSY_PALETTE_CONVERSION");
                };

                color.push(sample);
            };

            const key = color.join(",");
            let index = lookup.get(key);

            if (index === undefined) {

                if (palette.length >= maxColors) {
                    throw new Error("PALETTE_CAPACITY_EXCEEDED");
                };

                index = palette.length;

                palette.push(color.slice(0, 3));
                transparency.push(color[3]);

                lookup.set(key, index);
            };

            indices[i / 4] = index;
        };

        // REMOVE UNNECESSARY TRAILING OPAQUE ALPHA VALUES
        while (transparency.at(-1) === 255) {
            transparency.pop();
        };

        return {
            palette,
            transparency,
            indices
        };
    };
    static getPaletteBitDepth(paletteLength) {
        this.validateInteger(paletteLength, 1, 256);

        for (const bitDepth of [1,2,4,8]) {
            if (paletteLength <= 2 ** bitDepth) {
                return bitDepth;
            };
        };
    };

    /** @PIXEL_INDEXING */
    static getPixelOffset(x, y, width, height, channels) {
        this.getImageSampleCount(width, height, channels);

        this.validateInteger(x, 0, width - 1);
        this.validateInteger(y, 0, height - 1);

        return (y * width + x) * channels;
    };
    static getPixel(samples, x, y, width, height, channels) {
        this.validateSampleArray(
            samples, width, height, channels
        );

        const offset = this.getPixelOffset(
            x, y, width, height, channels
        );

        return Array.from(
            samples.subarray(offset, offset + channels)
        );
    };
    static setPixel(
        samples,
        x,
        y,
        width,
        height,
        channels,
        pixel,
        bitDepth = 16
    ) {
        this.validateSampleArray(
            samples, width, height, channels
        );

        safety.isLen(pixel, channels);

        const max = this.getMaxSampleValue(bitDepth);

        for (const sample of pixel) {
            this.validateInteger(sample, 0, max);
        };

        const offset = this.getPixelOffset(
            x, y, width, height, channels
        );

        samples.set(pixel, offset);

        return samples;
    };

    /** @IMAGE_MANIPULATION */
    static cloneSamples(samples) {
        if (!(samples instanceof Uint16Array)) {
            throw new TypeError("INVALID_SAMPLES");
        };

        return samples.slice();
    };
    static fillSamples(
        width,
        height,
        channels,
        pixel,
        bitDepth = 16,
        maxBytes = this.DEFAULT_MEMORY_LIMIT
    ) {
        const count = this.getImageSampleCount(
            width, height, channels
        );

        safety.isLen(pixel, channels);

        const max = this.getMaxSampleValue(bitDepth);

        for (const sample of pixel) {
            this.validateInteger(sample, 0, max);
        };

        const result = this.allocateSamples(count, maxBytes);

        for (let i = 0; i < count; i += channels) {
            result.set(pixel, i);
        };

        return result;
    };
    static cropSamples(
        samples,
        width,
        height,
        channels,
        x,
        y,
        cropWidth,
        cropHeight,
        maxBytes = this.DEFAULT_MEMORY_LIMIT
    ) {
        this.validateSampleArray(
            samples, width, height, channels
        );

        this.validateDimensions(cropWidth, cropHeight);

        this.validateInteger(x, 0, width - 1);
        this.validateInteger(y, 0, height - 1);

        if (
            x + cropWidth > width ||
            y + cropHeight > height
        ) {
            throw new Error("INVALID_CROP_BOUNDS");
        };

        const result = this.allocateSamples(
            cropWidth * cropHeight * channels,
            maxBytes
        );

        const rowLength = cropWidth * channels;

        for (let row = 0; row < cropHeight; row++) {

            const offset = (
                (y + row) * width + x
            ) * channels;

            result.set(
                samples.subarray(offset, offset + rowLength),
                row * rowLength
            );
        };

        return result;
    };
    static resizeNearest(
        samples,
        width,
        height,
        channels,
        newWidth,
        newHeight,
        maxBytes = this.DEFAULT_MEMORY_LIMIT
    ) {
        this.validateSampleArray(
            samples, width, height, channels
        );

        const count = this.getImageSampleCount(
            newWidth, newHeight, channels
        );

        const result = this.allocateSamples(count, maxBytes);

        for (let y = 0; y < newHeight; y++) {

            const sourceY = Math.floor(
                (y + 0.5) * height / newHeight
            );

            for (let x = 0; x < newWidth; x++) {

                const sourceX = Math.floor(
                    (x + 0.5) * width / newWidth
                );

                const sourceOffset = (
                    sourceY * width + sourceX
                ) * channels;

                const targetOffset = (
                    y * newWidth + x
                ) * channels;

                for (let c = 0; c < channels; c++) {
                    result[targetOffset + c] =
                        samples[sourceOffset + c];
                };
            };
        };

        return result;
    };

    /** @ALPHA_COMPOSITING */
    static blendRGBA(source, destination, bitDepth = 16) {
        this.validateRGBADepth(bitDepth);

        safety.isLen(source, 4);
        safety.isLen(destination, 4);

        const max = this.getMaxSampleValue(bitDepth);

        for (const value of [...source, ...destination]) {
            this.validateInteger(value, 0, max);
        };

        const sa = source[3];
        const da = destination[3];

        const denominator = sa * max + da * (max - sa);

        if (denominator === 0) {
            return [0,0,0,0];
        };

        const result = [];

        // STRAIGHT ALPHA SOURCE-OVER
        for (let c = 0; c < 3; c++) {

            const numerator =
                source[c] * sa * max +
                destination[c] * da * (max - sa);

            result.push(
                Math.round(numerator / denominator)
            );
        };

        result.push(
            Math.round(denominator / max)
        );

        return result;
    };

    /** @APNG_FRAME_EXTRACTION */
    static readAPNGFrames(chunks, ihdr) {
        this.validateChunks(chunks);
        this.validateIHDR(ihdr);

        const control = this.getChunk(chunks, "acTL");

        if (!control) {
            throw new Error("MISSING_ACTL");
        };

        const animation = this.readACTL(control.data);

        const frames = [];

        let current = null;
        let sequenceNumber = 0;
        let seenIDAT = false;

        for (const {type, data} of chunks) {

            switch (type) {

                case "fcTL": {
                    const frame = this.readFCTL(data, ihdr);

                    if (frame.sequenceNumber !== sequenceNumber++) {
                        throw new Error("INVALID_APNG_SEQUENCE");
                    };

                    if (current !== null && current.parts.length === 0) {
                        throw new Error("MISSING_FRAME_DATA");
                    };

                    const usesIDAT = !seenIDAT;

                    if (usesIDAT) {

                        if (
                            frames.length !== 0 ||
                            frame.xOffset !== 0 ||
                            frame.yOffset !== 0 ||
                            frame.width !== ihdr.width ||
                            frame.height !== ihdr.height
                        ) {
                            throw new Error("INVALID_DEFAULT_FRAME");
                        };
                    };

                    current = {
                        control: frame,
                        usesIDAT,
                        parts: []
                    };

                    frames.push(current);

                    break;
                };

                case "IDAT": {
                    seenIDAT = true;

                    if (current !== null && current.usesIDAT) {
                        current.parts.push(data);
                    };

                    break;
                };

                case "fdAT": {
                    if (
                        !seenIDAT ||
                        current === null ||
                        current.usesIDAT
                    ) {
                        throw new Error("UNEXPECTED_FDAT");
                    };

                    const frameData = this.readFDAT(data);

                    if (frameData.sequenceNumber !== sequenceNumber++) {
                        throw new Error("INVALID_APNG_SEQUENCE");
                    };

                    current.parts.push(frameData.frameData);

                    break;
                };

            };
        };

        if (frames.length !== animation.numFrames) {
            throw new Error("FRAME_COUNT_MISMATCH");
        };

        for (const frame of frames) {

            if (
                frame.parts.length === 0 ||
                frame.parts.every(part => part.length === 0)
            ) {
                throw new Error("MISSING_FRAME_DATA");
            };
        };

        return {
            numFrames: animation.numFrames,
            numPlays: animation.numPlays,
            defaultImageIncluded: frames[0].usesIDAT,
            frames
        };
    };

    /** @APNG_FRAME_SERIALIZATION */
    static splitFrameData(
        data,
        sequenceNumber,
        chunkSize = 65536
    ) {
        safety.isBuf(data);
        safety.isMinLen(data, 1);

        this.validateInteger(sequenceNumber, 0, 0xffffffff);
        this.validateInteger(chunkSize, 1, 0x7fffffff - 4);

        const count = Math.ceil(data.length / chunkSize);

        if (sequenceNumber + count - 1 > 0xffffffff) {
            throw new Error("APNG_SEQUENCE_OVERFLOW");
        };

        const chunks = MISC.splitEveryBytes(data, chunkSize).map(
            part => this.createChunk(
                "fdAT",
                this.writeFDAT(sequenceNumber++, part)
            )
        );

        return {
            chunks,
            sequenceNumber
        };
    };

    /** @APNG_FRAME_COMPOSITING */
    static compositeFrame(
        canvas,
        frame,
        canvasWidth,
        canvasHeight,
        control,
        bitDepth = 16,
        firstFrame = false,
        maxBytes = this.DEFAULT_MEMORY_LIMIT
    ) {
        this.validateRGBASamples(canvas, bitDepth);
        this.validateRGBASamples(frame, bitDepth);

        safety.isBool(firstFrame);

        this.validateSampleArray(
            canvas, canvasWidth, canvasHeight, 4
        );

        this.validateFCTL(control, {
            width: canvasWidth,
            height: canvasHeight
        });

        this.validateSampleArray(
            frame, control.width, control.height, 4
        );

        this.validateAllocation(canvas.byteLength, maxBytes);

        const displayed = canvas.slice();

        for (let y = 0; y < control.height; y++) {
            for (let x = 0; x < control.width; x++) {

                const sourceOffset = (
                    y * control.width + x
                ) * 4;

                const destinationOffset = (
                    (control.yOffset + y) * canvasWidth +
                    control.xOffset + x
                ) * 4;

                const source = frame.subarray(
                    sourceOffset,
                    sourceOffset + 4
                );

                if (control.blendOp === this.BlendOp.SOURCE) {
                    displayed.set(source, destinationOffset);
                } else {

                    const destination = displayed.subarray(
                        destinationOffset,
                        destinationOffset + 4
                    );

                    displayed.set(
                        this.blendRGBA(
                            source, destination, bitDepth
                        ),
                        destinationOffset
                    );
                };
            };
        };

        let disposeOp = control.disposeOp;

        if (firstFrame && disposeOp === this.DisposeOp.PREVIOUS) {
            disposeOp = this.DisposeOp.BACKGROUND;
        };

        let nextCanvas;

        switch (disposeOp) {

            case 0: {
                nextCanvas = displayed.slice();

                break;
            };

            case 1: {
                nextCanvas = displayed.slice();

                for (let y = 0; y < control.height; y++) {

                    const start = (
                        (control.yOffset + y) * canvasWidth +
                        control.xOffset
                    ) * 4;

                    nextCanvas.fill(
                        0,
                        start,
                        start + control.width * 4
                    );
                };

                break;
            };

            case 2: {
                nextCanvas = canvas.slice();

                break;
            };

        };

        return {
            displayed,
            nextCanvas,
            delay: this.getFrameDelay(
                control.delayNum,
                control.delayDen
            )
        };
    };

    /** @CHUNK_ORDERING */
    static SINGLETON_CHUNKS = Object.freeze([
        "IHDR",
        "PLTE",
        "IEND",
        "tRNS",
        "cHRM",
        "gAMA",
        "iCCP",
        "sBIT",
        "sRGB",
        "cICP",
        "mDCV",
        "cLLI",
        "bKGD",
        "hIST",
        "pHYs",
        "eXIf",
        "tIME",
        "oFFs",
        "pCAL",
        "sCAL",
        "sTER",
        "acTL"
    ]);
    static BEFORE_PLTE = Object.freeze([
        "cHRM",
        "gAMA",
        "iCCP",
        "sBIT",
        "sRGB",
        "cICP",
        "mDCV",
        "cLLI"
    ]);
    static BEFORE_IDAT = Object.freeze([
        ...this.BEFORE_PLTE,
        "PLTE",
        "tRNS",
        "bKGD",
        "hIST",
        "pHYs",
        "sPLT",
        "eXIf",
        "oFFs",
        "pCAL",
        "sCAL",
        "sTER",
        "acTL"
    ]);
    static AFTER_PLTE = Object.freeze([
        "tRNS",
        "bKGD",
        "hIST"
    ]);
    static validateChunkOrdering(chunks) {
        this.validateChunks(chunks);

        const firstIDAT = chunks.findIndex(
            chunk => chunk.type === "IDAT"
        );

        const lastIDAT = chunks.findLastIndex(
            chunk => chunk.type === "IDAT"
        );

        const plteIndex = chunks.findIndex(
            chunk => chunk.type === "PLTE"
        );

        const seen = new Set();

        for (let i = 0; i < chunks.length; i++) {

            const {type} = chunks[i];

            // REJECT DUPLICATE SINGLETON CHUNKS
            if (this.SINGLETON_CHUNKS.includes(type)) {

                if (seen.has(type)) {
                    throw new Error(`DUPLICATE_${type}`);
                };

                seen.add(type);
            };

            // CHUNKS REQUIRED BEFORE PLTE
            if (
                plteIndex !== -1 &&
                this.BEFORE_PLTE.includes(type) &&
                i > plteIndex
            ) {
                throw new Error(`INVALID_${type}_POSITION`);
            };

            // CHUNKS REQUIRED BEFORE IDAT
            if (
                this.BEFORE_IDAT.includes(type) &&
                i > firstIDAT
            ) {
                throw new Error(`INVALID_${type}_POSITION`);
            };

            // CHUNKS REQUIRED AFTER PLTE WHEN PRESENT
            if (
                plteIndex !== -1 &&
                this.AFTER_PLTE.includes(type) &&
                i < plteIndex
            ) {
                throw new Error(`INVALID_${type}_POSITION`);
            };

            // APNG FRAME DATA MUST FOLLOW IDAT
            if (type === "fdAT" && i < lastIDAT) {
                throw new Error("INVALID_FDAT_POSITION");
            };
        };

        // HIST REQUIRES PLTE
        if (
            this.hasChunk(chunks, "hIST") &&
            plteIndex === -1
        ) {
            throw new Error("HIST_REQUIRES_PLTE");
        };

        // DIGITAL SIGNATURE PAIR PLACEMENT
        const signatures = this.getChunks(chunks, "dSIG");

        if (signatures.length > 0) {

            let first = 0;
            let last = 0;

            for (
                let i = 1;
                i < chunks.length &&
                chunks[i].type === "dSIG";
                i++
            ) {
                first++;
            };

            for (
                let i = chunks.length - 2;
                i >= 0 &&
                chunks[i].type === "dSIG";
                i--
            ) {
                last++;
            };

            if (
                first !== last ||
                first + last !== signatures.length
            ) {
                throw new Error("INVALID_DSIG_PLACEMENT");
            };
        };

        return true;
    };

    /** @CHUNK_CONTENT_VALIDATION */
    static validateChunkContents(
        chunks,
        maxMetadataOutputLength = this.DEFAULT_MEMORY_LIMIT
    ) {
        this.validateChunkOrdering(chunks);

        const ihdr = this.readIHDR(
            this.getChunk(chunks, "IHDR").data
        );

        const {colorType, bitDepth} = ihdr;

        const plte = this.getChunk(chunks, "PLTE");

        let paletteLength = 0;

        if (colorType === 3 && !plte) {
            throw new Error("MISSING_PLTE");
        };

        if (plte) {

            this.validatePLTE(
                plte.data,
                colorType,
                bitDepth
            );

            paletteLength = plte.data.length / 3;
        };

        const suggestedPalettes = new Set();

        for (const {type, data} of chunks) {

            switch (type) {

                case "tRNS":
                    this.validateTRNS(
                        data, colorType, bitDepth, paletteLength
                    );
                    break;

                case "cHRM":
                    this.readCHRM(data);
                    break;

                case "gAMA":
                    this.readGAMA(data);
                    break;

                case "iCCP":
                    this.readICCP(data, maxMetadataOutputLength);
                    break;

                case "sBIT":
                    this.validateSBIT(data, colorType, bitDepth);
                    break;

                case "sRGB":
                    this.readSRGB(data);
                    break;

                case "cICP":
                    this.readCICP(data);
                    break;

                case "mDCV":
                    this.readMDCV(data);
                    break;

                case "cLLI":
                    this.readCLLI(data);
                    break;

                case "tEXt":
                    this.readTEXT(data);
                    break;

                case "zTXt":
                    this.readZTXT(data, maxMetadataOutputLength);
                    break;

                case "iTXt":
                    this.readITXT(data, maxMetadataOutputLength);
                    break;

                case "bKGD":
                    this.readBKGD(
                        data, colorType, bitDepth, paletteLength
                    );
                    break;

                case "hIST":
                    this.readHIST(data, paletteLength);
                    break;

                case "pHYs":
                    this.readPHYS(data);
                    break;

                case "sPLT": {
                    const palette = this.readSPLT(data);

                    if (suggestedPalettes.has(palette.name)) {
                        throw new Error("DUPLICATE_SPLT_NAME");
                    };

                    suggestedPalettes.add(palette.name);

                    break;
                };

                case "eXIf":
                    this.validateEXIF(data);
                    break;

                case "tIME":
                    this.readTIME(data);
                    break;

                case "oFFs":
                    this.readOFFS(data);
                    break;

                case "pCAL":
                    this.readPCAL(data);
                    break;

                case "sCAL":
                    this.readSCAL(data);
                    break;

                case "sTER":
                    this.readSTER(data);
                    this.getStereoSubimageWidth(ihdr.width);
                    break;

                case "gIFg":
                    this.readGIFG(data);
                    break;

                case "gIFx":
                    this.readGIFX(data);
                    break;

                case "gIFt":
                    this.readGIFT(data);
                    break;

                case "acTL":
                    this.readACTL(data);
                    break;

                case "fcTL":
                    this.readFCTL(data, ihdr);
                    break;

                case "fdAT":
                    this.readFDAT(data);
                    break;

            };
        };

        const hasACTL = this.hasChunk(chunks, "acTL");
        const hasFCTL = this.hasChunk(chunks, "fcTL");
        const hasFDAT = this.hasChunk(chunks, "fdAT");

        if (hasACTL) {
            this.readAPNGFrames(chunks, ihdr);
        } else if (hasFCTL || hasFDAT) {
            throw new Error("MISSING_ACTL");
        };

        return true;
    };

    /** @IMAGE_DATA_VALIDATION */
    static validateFilteredData(data, ihdr) {
        safety.isBuf(data);

        this.validateIHDR(ihdr);

        const expectedLength = this.getFilteredDataLength(
            ihdr.width,
            ihdr.height,
            ihdr.colorType,
            ihdr.bitDepth,
            ihdr.interlaceMethod
        );

        safety.isLen(data, expectedLength);

        return true;
    };
    static validateImageSamples(samples, ihdr, paletteLength) {
        this.validateIHDR(ihdr);

        const {width, height, colorType, bitDepth} = ihdr;
        const channels = this.getChannels(colorType);

        this.validateSampleArray(
            samples, width, height, channels
        );

        let max = this.getMaxSampleValue(bitDepth);

        if (colorType === 3) {
            this.validatePaletteLength(
                paletteLength, colorType, bitDepth
            );

            max = paletteLength - 1;
        };

        for (const sample of samples) {

            if (sample > max) {
                throw new Error(
                    colorType === 3
                        ? "INVALID_PALETTE_INDEX"
                        : "INVALID_SAMPLE_VALUE"
                );
            };
        };

        return true;
    };

    /** @UNKNOWN_CHUNKS */
    static isKnownChunk(type) {
        this.validateChunkType(type);

        return Object.values(this.ChunkType).includes(type);
    };
    static getUnknownChunks(chunks) {
        return chunks.filter(
            chunk => !this.isKnownChunk(chunk.type)
        );
    };
    static canPreserveUnknownChunk(type, criticalChanged = false) {
        this.validateChunkType(type);
        safety.isBool(criticalChanged);

        if (this.isCritical(type)) {
            throw new Error("UNKNOWN_CRITICAL_CHUNK");
        };

        return !criticalChanged || this.isSafeToCopy(type);
    };
    static filterUnknownChunks(chunks, criticalChanged = false) {
        safety.isBool(criticalChanged);

        return chunks.filter(({type}) =>
            this.isKnownChunk(type) ||
            this.canPreserveUnknownChunk(type, criticalChanged)
        );
    };

    /** @IMAGE_DATA_DECODING */
    static decodeImageData(
        compressed,
        ihdr,
        maxBytes = this.DEFAULT_MEMORY_LIMIT
    ) {
        safety.isBuf(compressed);
        this.validateIHDR(ihdr);

        const {
            width,
            height,
            colorType,
            bitDepth,
            interlaceMethod
        } = ihdr;

        const channels = this.getChannels(colorType);

        const sampleCount = this.getImageSampleCount(
            width,
            height,
            channels
        );

        // VALIDATE ALLOCATION SIZE
        this.validateAllocation(sampleCount * 2, maxBytes);

        // CALCULATE EXPECTED DECOMPRESSED LENGTH
        const expectedLength = this.getFilteredDataLength(
            width,
            height,
            colorType,
            bitDepth,
            interlaceMethod
        );

        this.validateAllocation(expectedLength, maxBytes);

        // DECOMPRESS IMAGE DATA
        const data = this.decompress(
            compressed,
            expectedLength
        );

        this.validateFilteredData(data, ihdr);

        // NON-INTERLACED IMAGE
        if (interlaceMethod === 0) {

            const result = this.readPass(
                data,
                0,
                width,
                height,
                colorType,
                bitDepth,
                maxBytes
            );

            if (result.offset !== data.length) {
                throw new Error("INVALID_IMAGE_DATA_LENGTH");
            };

            return result.samples;
        };

        // DETERMINE ADAM7 PASSES
        const passes = this.getPasses(
            width,
            height,
            interlaceMethod
        );

        // ALLOCATE FINAL IMAGE
        const samples = this.allocateSamples(
            sampleCount,
            maxBytes
        );

        let offset = 0;

        for (const pass of passes) {

            // SKIP EMPTY PASSES
            if (pass.width === 0 || pass.height === 0) {
                continue;
            };

            // DECODE INDIVIDUAL PASS
            const result = this.readPass(
                data,
                offset,
                pass.width,
                pass.height,
                colorType,
                bitDepth,
                maxBytes
            );

            offset = result.offset;

            // INSERT PASS INTO FINAL IMAGE
            this.insertPass(
                samples,
                result.samples,
                width,
                height,
                channels,
                pass
            );
        };

        // VERIFY COMPLETE DATA CONSUMPTION
        if (offset !== data.length) {
            throw new Error("INVALID_IMAGE_DATA_LENGTH");
        };

        return samples;
    };

    /** @METADATA_DECODING */
    static readMetadata(
        chunks,
        ihdr,
        paletteLength,
        maxMetadataOutputLength = this.DEFAULT_MEMORY_LIMIT
    ) {
        const metadata = Object.create(null);

        const {colorType, bitDepth} = ihdr;

        for (const {type, data} of chunks) {

            let value;

            switch (type) {

                // HANDLED SEPARATELY
                case "IHDR":
                case "PLTE":
                case "IDAT":
                case "IEND":
                case "tRNS":
                case "acTL":
                case "fcTL":
                case "fdAT":
                    continue;

                // TEXT
                case "tEXt":
                    value = this.readTEXT(data);
                    break;

                case "zTXt":
                    value = this.readZTXT(
                        data, maxMetadataOutputLength
                    );
                    break;

                case "iTXt":
                    value = this.readITXT(
                        data, maxMetadataOutputLength
                    );
                    break;

                // COLOR SPACE
                case "cHRM":
                    value = this.readCHRM(data);
                    break;

                case "gAMA":
                    value = this.readGAMA(data);
                    break;

                case "sRGB":
                    value = this.readSRGB(data);
                    break;

                case "sBIT":
                    value = this.readSBIT(
                        data, colorType, bitDepth
                    );
                    break;

                case "iCCP":
                    value = this.readICCP(
                        data, maxMetadataOutputLength
                    );
                    break;

                case "cICP":
                    value = this.readCICP(data);
                    break;

                // HDR
                case "mDCV":
                    value = this.readMDCV(data);
                    break;

                case "cLLI":
                    value = this.readCLLI(data);
                    break;

                // MISCELLANEOUS
                case "bKGD":
                    value = this.readBKGD(
                        data, colorType, bitDepth, paletteLength
                    );
                    break;

                case "hIST":
                    value = this.readHIST(data, paletteLength);
                    break;

                case "pHYs":
                    value = this.readPHYS(data);
                    break;

                case "sPLT":
                    value = this.readSPLT(data);
                    break;

                case "eXIf":
                    value = this.readEXIF(data);
                    break;

                case "tIME":
                    value = this.readTIME(data);
                    break;

                // EXTENSIONS
                case "oFFs":
                    value = this.readOFFS(data);
                    break;

                case "pCAL":
                    value = this.readPCAL(data);
                    break;

                case "sCAL":
                    value = this.readSCAL(data);
                    break;

                case "sTER":
                    value = this.readSTER(data);
                    break;

                case "gIFg":
                    value = this.readGIFG(data);
                    break;

                case "gIFx":
                    value = this.readGIFX(data);
                    break;

                case "gIFt":
                    value = this.readGIFT(data);
                    break;

                case "fRAc":
                    value = this.readFRAC(data);
                    break;

                case "dSIG":
                    value = this.readDSIG(data);
                    break;

                // PRESERVE UNKNOWN ANCILLARY CHUNKS
                default:
                    value = data;
                    break;

            };

            // PRESERVE MULTIPLE CHUNKS OF THE SAME TYPE
            if (!metadata[type]) {
                metadata[type] = [];
            };

            metadata[type].push(value);
        };

        return metadata;
    };

    /** @DECODE */
    static decode(input, {
        validateCRC = true,
        includeRGBA = false,
        rgbaBitDepth = 16,
        decodeAnimation = true,
        renderAnimation = true,
        maxBytes = this.DEFAULT_MEMORY_LIMIT,
        maxMetadataOutputLength = maxBytes
    } = {}) {

        /** @VALIDATE_OPTIONS */

        safety.isBool(validateCRC);
        safety.isBool(includeRGBA);
        safety.isBool(decodeAnimation);
        safety.isBool(renderAnimation);

        this.validateRGBADepth(rgbaBitDepth);

        this.validateInteger(
            maxBytes,
            1,
            Number.MAX_SAFE_INTEGER
        );

        this.validateInteger(
            maxMetadataOutputLength,
            1,
            Number.MAX_SAFE_INTEGER
        );

        /** @LOAD_IMAGE */

        let buffer;

        if (typeof input === "string") {

            this.validateAllocation(
                fs.statSync(input).size,
                maxBytes
            );

            buffer = fs.readFileSync(input);

        } else {

            safety.isBuf(input);

            buffer = input;
        };

        this.validateAllocation(buffer.length, maxBytes);

        /** @MEMORY_BUDGET */

        let retainedBytes = 0;

        const reserve = bytes => {

            this.validateAllocation(
                retainedBytes + bytes,
                maxBytes
            );

            retainedBytes += bytes;
        };

        /** @CHUNKS */

        const chunks = this.readChunks(buffer, {validateCRC});

        this.validateChunkContents(
            chunks,
            maxMetadataOutputLength
        );

        /** @IHDR */

        const ihdr = this.readIHDR(
            this.getChunk(chunks, "IHDR").data
        );

        const {
            width,
            height,
            colorType,
            bitDepth
        } = ihdr;

        const channels = this.getChannels(colorType);

        /** @PLTE */

        const plte = this.getChunk(chunks, "PLTE");

        const palette = plte
            ? this.readPLTE(plte.data, colorType, bitDepth)
            : [];

        /** @TRNS */

        const trns = this.getChunk(chunks, "tRNS");

        const transparency = trns
            ? this.readTRNS(
                trns.data,
                colorType,
                bitDepth,
                palette.length
            )
            : [];

        /** @METADATA */

        const metadata = this.readMetadata(
            chunks,
            ihdr,
            palette.length,
            maxMetadataOutputLength
        );

        /** @IDAT */

        const compressed = this.readIDAT(chunks);

        reserve(
            this.getImageSampleCount(
                width, height, channels
            ) * 2
        );

        /** @DECODE_DEFAULT_IMAGE */

        const samples = this.decodeImageData(
            compressed,
            ihdr,
            maxBytes
        );

        this.validateImageSamples(
            samples,
            ihdr,
            palette.length
        );

        /** @IMAGE_OBJECT */

        const image = {
            ...ihdr,
            channels,
            samples,
            palette,
            transparency,
            metadata,
            chunks,
            isAnimated: this.hasChunk(chunks, "acTL"),
            animation: null
        };

        /** @OPTIONAL_RGBA */

        const rgbaOptions = {
            palette,
            transparency,
            outputBitDepth: rgbaBitDepth,
            maxBytes
        };

        if (includeRGBA) {

            reserve(
                this.getImageSampleCount(width, height, 4) * 2
            );

            image.rgba = this.samplesToRGBA(
                samples,
                colorType,
                bitDepth,
                rgbaOptions
            );

            image.rgbaBitDepth = rgbaBitDepth;
        };

        /** @APNG */

        if (image.isAnimated && decodeAnimation) {

            const animation = this.readAPNGFrames(
                chunks,
                ihdr
            );

            const frames = [];

            // INITIAL TRANSPARENT ANIMATION CANVAS
            let canvas = renderAnimation
                ? this.allocateSamples(
                    this.getImageSampleCount(width, height, 4),
                    maxBytes
                )
                : null;

            for (let i = 0; i < animation.frames.length; i++) {

                const frame = animation.frames[i];
                const control = frame.control;

                // INHERIT IMAGE FORMAT
                const frameIHDR = {
                    ...ihdr,
                    width: control.width,
                    height: control.height
                };

                let frameSamples;

                // REUSE IDAT IF DEFAULT IMAGE IS FIRST FRAME
                if (frame.usesIDAT) {

                    frameSamples = samples;

                } else {

                    reserve(
                        this.getImageSampleCount(
                            control.width,
                            control.height,
                            channels
                        ) * 2
                    );

                    // CONCATENATE COMPRESSED FRAME DATA
                    const frameCompressed = Buffer.concat(
                        frame.parts
                    );

                    // DECODE FRAME
                    frameSamples = this.decodeImageData(
                        frameCompressed,
                        frameIHDR,
                        maxBytes
                    );

                    this.validateImageSamples(
                        frameSamples,
                        frameIHDR,
                        palette.length
                    );
                };

                const decodedFrame = {
                    ...control,
                    usesIDAT: frame.usesIDAT,
                    samples: frameSamples,
                    delay: this.getFrameDelay(
                        control.delayNum,
                        control.delayDen
                    )
                };

                /** @FRAME_RGBA */

                let frameRGBA;

                if (includeRGBA || renderAnimation) {

                    if (frame.usesIDAT && image.rgba) {

                        frameRGBA = image.rgba;

                    } else {

                        if (includeRGBA) {

                            reserve(
                                this.getImageSampleCount(
                                    control.width,
                                    control.height,
                                    4
                                ) * 2
                            );
                        };

                        frameRGBA = this.samplesToRGBA(
                            frameSamples,
                            colorType,
                            bitDepth,
                            rgbaOptions
                        );
                    };
                };

                if (includeRGBA) {
                    decodedFrame.rgba = frameRGBA;
                    decodedFrame.rgbaBitDepth = rgbaBitDepth;
                };

                /** @FRAME_COMPOSITING */

                if (renderAnimation) {

                    reserve(
                        this.getImageSampleCount(
                            width, height, 4
                        ) * 2
                    );

                    const rendered = this.compositeFrame(
                        canvas,
                        frameRGBA,
                        width,
                        height,
                        control,
                        rgbaBitDepth,
                        i === 0,
                        maxBytes
                    );

                    decodedFrame.displayed = rendered.displayed;

                    canvas = rendered.nextCanvas;
                };

                frames.push(decodedFrame);
            };

            image.animation = {
                numFrames: animation.numFrames,
                numPlays: animation.numPlays,
                defaultImageIncluded: animation.defaultImageIncluded,
                rgbaBitDepth,
                frames
            };
        };

        return image;
    };

    /** @ANALYZE */
    static analyzeFilters(input, {
        validateCRC = true,
        frameIndex = null,
        maxBytes = this.DEFAULT_MEMORY_LIMIT
    } = {}) {

        safety.isBool(validateCRC);

        /** @LOAD_IMAGE */

        let buffer;

        if (typeof input === "string") {

            this.validateAllocation(
                fs.statSync(input).size,
                maxBytes
            );

            buffer = fs.readFileSync(input);

        } else {
            safety.isBuf(input);
            buffer = input;
        };

        this.validateAllocation(buffer.length, maxBytes);

        /** @CHUNKS */

        const chunks = this.readChunks(buffer, {validateCRC});

        let ihdr = this.readIHDR(
            this.getChunk(chunks, "IHDR").data
        );

        let compressed;

        /** @SELECT_IMAGE_DATA */

        if (frameIndex === null) {

            compressed = this.readIDAT(chunks);

        } else {

            const animation = this.readAPNGFrames(chunks, ihdr);

            this.validateInteger(
                frameIndex,
                0,
                animation.frames.length - 1
            );

            const frame = animation.frames[frameIndex];

            compressed = Buffer.concat(frame.parts);

            ihdr = {
                ...ihdr,
                width: frame.control.width,
                height: frame.control.height
            };
        };

        /** @DECOMPRESSION */

        const expectedLength = this.getFilteredDataLength(
            ihdr.width,
            ihdr.height,
            ihdr.colorType,
            ihdr.bitDepth,
            ihdr.interlaceMethod
        );

        this.validateAllocation(expectedLength, maxBytes);

        const data = this.decompress(
            compressed,
            expectedLength
        );

        this.validateFilteredData(data, ihdr);

        /** @IMAGE_PROPERTIES */

        const bpp = this.getBytesPerPixel(
            ihdr.colorType,
            ihdr.bitDepth
        );

        const passes = this.getPasses(
            ihdr.width,
            ihdr.height,
            ihdr.interlaceMethod
        );

        const scanlines = [];

        let offset = 0;

        /** @SCANLINE_ANALYSIS */

        for (const pass of passes) {

            if (pass.width === 0 || pass.height === 0) {
                continue;
            };

            const scanlineLength = this.getScanlineLength(
                pass.width,
                ihdr.colorType,
                ihdr.bitDepth
            );

            let previous = null;

            for (let row = 0; row < pass.height; row++) {

                const scanlineOffset = offset;

                // READ ORIGINAL FILTERED SCANLINE
                const original = this.readScanline(
                    data,
                    offset,
                    scanlineLength
                );

                offset = original.offset;

                // RECONSTRUCT RAW SCANLINE
                const raw = this.unfilter(
                    original.data,
                    previous,
                    bpp,
                    original.type
                );

                // DETERMINE MINIMUM SAD FILTER
                const expected = this.selectFilter(
                    raw,
                    previous,
                    bpp
                );

                // CALCULATE ORIGINAL SAD
                const usedSAD = this.SAD(original.data);

                // STORE SCANLINE ANALYSIS
                scanlines.push({
                    pass: pass.pass,
                    row,
                    y: pass.startY + row * pass.stepY,
                    offset: scanlineOffset,

                    usedFilter: original.type,
                    expectedFilter: expected.type,

                    usedSAD,
                    expectedSAD: expected.score,
                    difference: usedSAD - expected.score,

                    matchesExpected: original.type === expected.type,
                    isMinimumSAD: usedSAD === expected.score,

                    filtered: original.data,
                    raw,
                    expectedFiltered: expected.data
                });

                previous = raw;
            };
        };

        if (offset !== data.length) {
            throw new Error("INVALID_IMAGE_DATA_LENGTH");
        };

        console.table(scanlines.map(({
            row,
            usedFilter,
            expectedFilter,
            usedSAD,
            expectedSAD,
            difference,
            matchesExpected,
            isMinimumSAD
        }) => ({
            row,
            usedFilter,
            expectedFilter,
            usedSAD,
            expectedSAD,
            difference,
            matchesExpected,
            isMinimumSAD
        })));

        return scanlines;
    };
};

class MATH {
    static findDivisors(N) {
        safety.isSafeInt(N);

        const result = [];

        for (let i = 1; i * i <= N; i++) {

            if (N % i !== 0) {continue};

            const j = N / i;

            result.push(i);

            if (i !== j) {result.push(j)};
        };

        return result.sort((a, b) => a - b);
    };
    static findFactorPairs(N) {
        return this.findDivisors(N).map(i => [i, N / i]);
    };
    static isOdd(A) {
        safety.isBig(A);
        return this.rem(A, 2n) !== 0n;
    };
    static isEven(A) {
        return !this.isOdd(A);
    };

    // MODULAR ARITHMETIC
    static rem(A, B) {
        safety.isBig(A);
        safety.isPositiveBig(B);

        // CALCULATE INTEGER QUOTIENT
        const Q = A / B;

        // SUBTRACT THE MULTIPLE FROM THE ORIGINAL NUMBER
        return A - Q * B;
    };
    static mod(A, M) {
        const R = this.rem(A, M);

        // NORMALIZE NEGATIVE REMAINDER
        return R < 0n ? R + M : R;
    };
    static modPow(A, E, M) {
        // same as mod, but more efficient calc of mod(A ** E, M))
        safety.isBig(A);
        safety.isNonNegativeBig(E);
        safety.isPositiveBig(M);

        // INITIALIZE BASE AND RESULT
        A = this.mod(A, M);
        let R = this.mod(1n, M);

        // EXPONENTIATION BY SQUARING
        while (E > 0n) {

            // MULTIPLY RESULT IF EXPONENT IS ODD
            if (this.isOdd(E)) {
                R = this.mod(R * A, M);
            };

            // SQUARE BASE
            A = this.mod(A ** 2n, M);

            // HALVE EXPONENT (INTEGER DIVISION)
            E = E / 2n;
        };

        return R;
    };
    static modInv(A, M) {
        safety.isBig(A);
        safety.isBig(M);
        safety.isPositiveBig(M - 1n);

        // INITIALIZE REMAINDERS
        let R0 = M;
        let R1 = this.mod(A, M);

        // INITIALIZE COEFFICIENTS
        let T0 = 0n;
        let T1 = 1n;

        // EXTENDED EUCLIDEAN ALGORITHM
        while (R1 !== 0n) {

            // CALCULATE INTEGER QUOTIENT
            const Q = R0 / R1;

            // UPDATE REMAINDERS
            [R0, R1] = [R1, R0 - Q * R1];

            // UPDATE COEFFICIENTS
            [T0, T1] = [T1, T0 - Q * T1];
        };

        // VALIDATE THAT THE GREATEST COMMON DIVISOR IS 1
        safety.isOneOf(R0, [1n]);

        // NORMALIZE MODULAR INVERSE
        return this.mod(T0, M);
    };
    static modSqrt(A, P) {
        safety.isBig(A);
        safety.isBig(P);
        safety.isPositiveBig(P - 1n);

        // NORMALIZE INPUT
        A = this.mod(A, P);

        // HANDLE TRIVIAL CASES
        if (A === 0n || P === 2n) {return A};

        // CHECK WHETHER A MODULAR SQUARE ROOT EXISTS
        if (this.modPow(A, (P - 1n) / 2n, P) !== 1n) {return null};

        // FACTOR P - 1 INTO Q * 2 ** S, WHERE Q IS ODD
        let Q = P - 1n;
        let S = 0n;

        while (this.isEven(Q)) {
            Q /= 2n;
            S++;
        };

        // FIND A QUADRATIC NON-RESIDUE
        let Z = 2n;

        while (this.modPow(Z, (P - 1n) / 2n, P) !== P - 1n) {
            Z++;
        };

        // INITIALIZE TONELLI-SHANKS VARIABLES
        let C = this.modPow(Z, Q, P);
        let R = this.modPow(A, (Q + 1n) / 2n, P);
        let T = this.modPow(A, Q, P);

        // TONELLI-SHANKS ALGORITHM
        while (T !== 1n) {

            // FIND THE SMALLEST I WHERE T ** (2 ** I) MOD P === 1
            let I = 0n;
            let V = T;

            while (V !== 1n) {
                V = this.mod(V ** 2n, P);
                I++;
            };

            // CALCULATE CORRECTION FACTOR
            const B = this.modPow(C, 2n ** (S - I - 1n), P);

            // UPDATE VARIABLES
            R = this.mod(R * B, P);
            C = this.mod(B ** 2n, P);
            T = this.mod(T * C, P);
            S = I;
        };

        return R;
    };
};

class SECP256K1 {
    // CURVE PARAMETERS

    // PRIME FIELD MODULUS (P - 1n === MAX_COORDINATE)
    static P = (2n ** 256n) - (2n ** 32n) - 977n;

    // CURVE COEFFICIENTS (mod(point.y ** 2n, P) === mod(point.x ** 3n + A * point.x + B, P))
    static A = 0n;
    static B = 7n;

    // GENERATOR POINT (STARTING POINT FOR PUBLIC KEY GENERATION)
    static G = {
        x: 0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798n,
        y: 0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8n
    };

    // GENERATOR POINT ORDER (N - 1n === MAX_PRIVATE_KEY)
    static N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n;

    // COFACTOR (TOTAL_CURVE_POINTS / N)
    static H = 1n;

    // TOTAL NUMBER OF CURVE POINTS (INCLUDING POINT AT INFINITY)
    static TOTAL_CURVE_POINTS = this.N * this.H;

    // POINT AT INFINITY
    static INF = null;


    // ELLIPTIC CURVE ARITHMETIC
    static pointNeg(point) {
        // HANDLE POINT AT INFINITY
        if (point === this.INF) {return this.INF};

        // VALIDATE POINT
        this.isValidPoint(point.x, point.y);

        // NEGATE Y COORDINATE
        return {
            x: point.x,
            y: MATH.mod(-point.y, this.P)
        };
    };
    static pointAdd(Q, R) {
        // VALIDATE POINTS
        if (Q !== this.INF) {this.isValidPoint(Q.x, Q.y)};
        if (R !== this.INF) {this.isValidPoint(R.x, R.y)};

        // HANDLE POINT AT INFINITY
        if (Q === this.INF) {return R};
        if (R === this.INF) {return Q};

        // HANDLE IDENTICAL X COORDINATES
        if (Q.x === R.x) {
            if (MATH.mod(Q.y + R.y, this.P) === 0n) {return this.INF};

            return this.pointDouble(Q);
        };

        // CALCULATE SLOPE (MODULAR DIVISION)
        const NUM = R.y - Q.y;
        const DEN = R.x - Q.x;

        const S = MATH.mod(NUM * MATH.modInv(DEN, this.P), this.P);

        // CALCULATE NEW COORDINATES
        const x = MATH.mod((S ** 2n) - Q.x - R.x, this.P);
        const y = MATH.mod((S * (Q.x - x)) - Q.y, this.P);

        return {x, y};
    };
    static pointDouble(point) {
        // HANDLE POINT AT INFINITY
        if (point === this.INF) {return this.INF};

        // VALIDATE POINT
        this.isValidPoint(point.x, point.y);

        // HANDLE ZERO Y COORDINATE
        if (point.y === 0n) {return this.INF};

        // CALCULATE SLOPE (MODULAR DIVISION)
        const NUM = (3n * (point.x ** 2n)) + this.A;
        const DEN = 2n * point.y;

        const S = MATH.mod(NUM * MATH.modInv(DEN, this.P), this.P);

        // CALCULATE NEW COORDINATES
        const x = MATH.mod((S ** 2n) - (2n * point.x), this.P);
        const y = MATH.mod((S * (point.x - x)) - point.y, this.P);

        return {x, y};
    };
    static pointMultiply(K, point) {
        // VALIDATE SCALAR
        safety.isNonNegativeBig(K);

        // HANDLE POINT AT INFINITY
        if (point === this.INF) {return this.INF};

        // VALIDATE POINT
        this.isValidPoint(point.x, point.y);

        // INITIALIZE WORKING POINT AND RESULT
        let Q = point;
        let R = this.INF;

        // DOUBLE-AND-ADD ALGORITHM
        while (K > 0n) {

            // ADD WORKING POINT IF SCALAR IS ODD
            if (MATH.isOdd(K)) {
                R = this.pointAdd(R, Q);
            };

            // DOUBLE WORKING POINT
            Q = this.pointDouble(Q);

            // HALVE SCALAR
            K = K / 2n;
        };

        return R;
    };
    static liftX(x) {
        // VALIDATE X COORDINATE
        safety.isBig(x);
        safety.isInRange(x, 0n, this.P);

        // CALCULATE Y SQUARED
        const Y2 = MATH.mod((x ** 3n) + (this.A * x) + this.B, this.P);

        // CALCULATE MODULAR SQUARE ROOT
        const Y = MATH.modSqrt(Y2, this.P);

        // CHECK WHETHER A VALID Y COORDINATE EXISTS
        if (Y === null) {return null};

        // SELECT EVEN Y COORDINATE
        const y = MATH.isEven(Y) ? Y : this.P - Y;

        return {x, y};
    };

    // KEYS AND SERIALIZATION
    static isValidPoint(x, y) {
        safety.isBig(x);
        safety.isBig(y);
        safety.isInRange(x, 0n, this.P);
        safety.isInRange(y, 0n, this.P);

        // VALIDATE CURVE EQUATION
        if (MATH.mod((y ** 2n), this.P) !== MATH.mod(((x ** 3n) + (this.A * x) + this.B), this.P)) {throw new Error("Point is not on the secp256k1 curve")}
    };
    static isValidPrivateKey(K) {
        safety.isBig(K);
        safety.isInRange(K, 1n, this.N);
    };
    static isValidPublicKey(point) {
        this.isValidPoint(point.x, point.y);
    };
    static getPublicKey(K) {
        this.isValidPrivateKey(K);
        return this.pointMultiply(K, this.G);
    };
    static encodePoint(point, compressed) {
        safety.isBool(compressed);

        // HANDLE POINT AT INFINITY
        if (point === this.INF) {return Buffer.from([0x00])};

        // VALIDATE POINT
        this.isValidPoint(point.x, point.y);

        // ALLOCATE OUTPUT BUFFER
        const B = Buffer.alloc(compressed ? 33 : 65);

        // SET PREFIX
        if (compressed) {
            B[0] = MATH.isOdd(point.y) ? 0x03 : 0x02;
        } else {
            B[0] = 0x04;
        };

        // SERIALIZE X COORDINATE
        ENCODING.intToBytesBE(point.x, 32).copy(B, 1);

        // SERIALIZE Y COORDINATE IF UNCOMPRESSED
        if (!compressed) {
            ENCODING.intToBytesBE(point.y, 32).copy(B, 33);
        };

        return B;
    };
    static decodePoint(B) {
        safety.isBuf(B);
        safety.isOneOf(B.length, [1, 33, 65]);

        // HANDLE POINT AT INFINITY
        if (B.length === 1) {
            safety.isOneOf(B[0], [0x00]);

            return this.INF;
        };

        // DECODE COMPRESSED POINT
        if (B.length === 33) {
            safety.isOneOf(B[0], [0x02, 0x03]);

            // DESERIALIZE X COORDINATE
            const x = ENCODING.bytesBEToInt(B.subarray(1, 33));

            // RECONSTRUCT POINT WITH EVEN Y COORDINATE
            const Q = this.liftX(x);

            // VALIDATE THAT THE POINT EXISTS
            safety.isNotNull(Q);

            // SELECT Y COORDINATE ACCORDING TO PREFIX
            return B[0] === 0x03 ? this.pointNeg(Q) : Q;
        };

        // DECODE UNCOMPRESSED POINT
        safety.isOneOf(B[0], [0x04]);

        // DESERIALIZE COORDINATES
        const x = ENCODING.bytesBEToInt(B.subarray(1, 33));
        const y = ENCODING.bytesBEToInt(B.subarray(33, 65));

        // VALIDATE POINT
        this.isValidPoint(x, y);

        return {x, y};
    };

    static generatePrivateKey() {        
        let K;

        // GENERATE RANDOM SCALAR UNTIL IT IS VALID
        do {
            K = ENCODING.bytesBEToInt(OFFLINE.randomBytes(32));
            
        } while (K === 0n || K >= this.N);

        return K;
    };

    // ECDSA
    static ecdsaSign(H, D) {
        safety.isBuf(H);
        safety.isSafeInt(H.length);
        this.isValidPrivateKey(D);

        // CONVERT HASH TO INTEGER (LEFTMOST 256 BITS)
        const E = ENCODING.bytesBEToInt(H.subarray(0, 32));

        while (true) {

            // GENERATE TEMPORARY SECRET SCALAR
            const K = this.generatePrivateKey(); // TODO: SECURE RNG

            // CALCULATE NONCE POINT
            const R = this.pointMultiply(K, this.G);

            // CALCULATE FIRST SIGNATURE COMPONENT
            const r = MATH.mod(R.x, this.N);

            if (r === 0n) {continue};

            // CALCULATE SECOND SIGNATURE COMPONENT
            const s = MATH.mod(
                MATH.modInv(K, this.N) * (E + (r * D)),
                this.N
            );

            if (s === 0n) {continue};

            // CALCULATE RECOVERY ID
            const ID = (R.x >= this.N ? 2 : 0) + (MATH.isOdd(R.y) ? 1 : 0);

            return {r, s, ID};
        };
    };
    static ecdsaVerify(H, SIGNATURE, Q) {
        safety.isBuf(H);
        safety.isSafeInt(H.length);

        // VALIDATE PUBLIC KEY
        this.isValidPublicKey(Q);

        // EXTRACT AND VALIDATE SIGNATURE COMPONENTS
        const {r, s} = SIGNATURE;

        safety.isBig(r);
        safety.isBig(s);
        safety.isInRange(r, 1n, this.N);
        safety.isInRange(s, 1n, this.N);

        // CONVERT HASH TO INTEGER (LEFTMOST 256 BITS)
        const E = ENCODING.bytesBEToInt(H.subarray(0, 32));

        // CALCULATE MODULAR INVERSE OF S
        const W = MATH.modInv(s, this.N);

        // CALCULATE VERIFICATION SCALARS
        const U1 = MATH.mod(E * W, this.N);
        const U2 = MATH.mod(r * W, this.N);

        // CALCULATE VERIFICATION POINT
        const Q1 = this.pointMultiply(U1, this.G);
        const Q2 = this.pointMultiply(U2, Q);
        const R = this.pointAdd(Q1, Q2);

        // REJECT POINT AT INFINITY
        if (R === this.INF) {return false};

        // VERIFY SIGNATURE
        return MATH.mod(R.x, this.N) === r;// better to throw?
    };
    static ecdsaRecover(H, SIGNATURE, ID = SIGNATURE.ID) {
        safety.isBuf(H);
        safety.isSafeInt(H.length);

        // EXTRACT AND VALIDATE SIGNATURE COMPONENTS
        const {r, s} = SIGNATURE;

        safety.isBig(r);
        safety.isBig(s);
        safety.isInRange(r, 1n, this.N);
        safety.isInRange(s, 1n, this.N);

        // RECOVER ALL POSSIBLE PUBLIC KEYS IF ID IS ABSENT
        if (ID === undefined) {
            const CANDIDATES = [];

            for (const i of [0, 1, 2, 3]) {
                const Q = this.ecdsaRecover(H, SIGNATURE, i);

                if (Q !== null) {CANDIDATES.push(Q)};
            };

            return CANDIDATES;
        };

        safety.isOneOf(ID, [0, 1, 2, 3]);

        // CONVERT HASH TO INTEGER
        const E = ENCODING.bytesBEToInt(H.subarray(0, 32));

        // RECONSTRUCT X COORDINATE OF NONCE POINT
        const x = ID >= 2 ? r + this.N : r;

        if (x >= this.P) {return null};

        // RECONSTRUCT NONCE POINT WITH EVEN Y
        let R = this.liftX(x);

        if (R === null) {return null};

        // SELECT Y COORDINATE ACCORDING TO RECOVERY ID
        if (MATH.isOdd(BigInt(ID))) {
            R = this.pointNeg(R);
        };

        // VERIFY NONCE POINT ORDER
        if (this.pointMultiply(this.N, R) !== this.INF) {
            return null;
        };

        // CALCULATE MODULAR INVERSE OF R COMPONENT
        const W = MATH.modInv(r, this.N);

        // CALCULATE RECOVERY SCALARS
        const U1 = MATH.mod(-E * W, this.N);
        const U2 = MATH.mod(s * W, this.N);

        // RECOVER PUBLIC KEY
        const Q1 = this.pointMultiply(U1, this.G);
        const Q2 = this.pointMultiply(U2, R);
        const Q = this.pointAdd(Q1, Q2);

        // REJECT POINT AT INFINITY
        if (Q === this.INF) {return null};

        return Q;
    };

    // SCHNORR
    static schnorrSign(M, D, AUX = OFFLINE.randomBytes(32)) {
        safety.isBuf(M);
        safety.isBuf(AUX);
        safety.isLen(AUX, 32);
        this.isValidPrivateKey(D);

        // DERIVE PUBLIC KEY
        const Q = this.getPublicKey(D);

        // NORMALIZE PRIVATE KEY FOR EVEN PUBLIC KEY Y COORDINATE
        const d = MATH.isOdd(Q.y) ? this.N - D : D;

        // SERIALIZE PRIVATE KEY AND PUBLIC KEY X COORDINATE
        const DB = ENCODING.intToBytesBE(d, 32);
        const QB = ENCODING.intToBytesBE(Q.x, 32);

        // HASH AUXILIARY RANDOMNESS
        const AH = Buffer.from(HASH.taggedHash("BIP0340/aux", AUX, "sha256"), "hex");

        // XOR PRIVATE KEY WITH AUXILIARY HASH
        const T = Buffer.alloc(32);

        for (let i = 0; i < 32; i++) {
            T[i] = DB[i] ^ AH[i];
        };

        // CALCULATE NONCE HASH
        const NH = Buffer.from(HASH.taggedHash(
            "BIP0340/nonce",
            Buffer.concat([T, QB, M]),
            "sha256"
        ), "hex");

        // DERIVE AND VALIDATE NONCE SCALAR
        const K = MATH.mod(ENCODING.bytesBEToInt(NH), this.N);

        this.isValidPrivateKey(K);

        // CALCULATE NONCE POINT
        const R = this.pointMultiply(K, this.G);

        // NORMALIZE NONCE FOR EVEN Y COORDINATE
        const k = MATH.isOdd(R.y) ? this.N - K : K;

        // SERIALIZE NONCE POINT X COORDINATE
        const RB = ENCODING.intToBytesBE(R.x, 32);

        // CALCULATE CHALLENGE HASH
        const CH = Buffer.from(HASH.taggedHash(
            "BIP0340/challenge",
            Buffer.concat([RB, QB, M]),
            "sha256"
        ), "hex");

        // CALCULATE CHALLENGE SCALAR
        const E = MATH.mod(ENCODING.bytesBEToInt(CH), this.N);

        // CALCULATE SECOND SIGNATURE COMPONENT
        const s = MATH.mod(k + (E * d), this.N);

        // SERIALIZE SIGNATURE
        const SIGNATURE = Buffer.concat([
            RB,
            ENCODING.intToBytesBE(s, 32)
        ]);

        // VERIFY GENERATED SIGNATURE
        if (!this.schnorrVerify(M, SIGNATURE, QB)) {throw new Error("Schnorr signature verification failed")};

        return SIGNATURE;
    };
    static schnorrVerify(M, SIGNATURE, QB) {
        safety.isBuf(M);
        safety.isBuf(SIGNATURE);
        safety.isBuf(QB);
        safety.isLen(SIGNATURE, 64);
        safety.isLen(QB, 32);

        // DESERIALIZE PUBLIC KEY X COORDINATE
        const x = ENCODING.bytesBEToInt(QB);

        if (x >= this.P) {return false};

        // RECONSTRUCT PUBLIC KEY WITH EVEN Y COORDINATE
        const Q = this.liftX(x);

        if (Q === null) {return false};

        // DESERIALIZE SIGNATURE COMPONENTS
        const RB = SIGNATURE.subarray(0, 32);
        const SB = SIGNATURE.subarray(32, 64);

        const r = ENCODING.bytesBEToInt(RB);
        const s = ENCODING.bytesBEToInt(SB);

        // VALIDATE SIGNATURE COMPONENT RANGES
        if (r >= this.P || s >= this.N) {return false};

        // CALCULATE CHALLENGE HASH
        const CH = Buffer.from(HASH.taggedHash(
            "BIP0340/challenge",
            Buffer.concat([RB, QB, M]),
            "sha256"
        ), "hex");

        // CALCULATE CHALLENGE SCALAR
        const E = MATH.mod(ENCODING.bytesBEToInt(CH), this.N);

        // RECONSTRUCT NONCE POINT
        const Q1 = this.pointMultiply(s, this.G);
        const Q2 = this.pointMultiply(E, Q);
        const R = this.pointAdd(Q1, this.pointNeg(Q2));

        // REJECT POINT AT INFINITY
        if (R === this.INF) {return false};

        // REJECT ODD Y COORDINATE
        if (MATH.isOdd(R.y)) {return false};

        // VERIFY SIGNATURE
        return R.x === r;
    };

    // ECDH
    static ecdh(D, Q) {
        // VALIDATE PRIVATE KEY AND PUBLIC KEY
        this.isValidPrivateKey(D);
        this.isValidPublicKey(Q);

        // CALCULATE SHARED POINT
        const R = this.pointMultiply(D, Q);

        // REJECT POINT AT INFINITY
        safety.isNotNull(R);

        // SERIALIZE SHARED SECRET (X COORDINATE)
        return ENCODING.intToBytesBE(R.x, 32);
    };

    // todo:
    // functionally complete in terms of the fundamental secp256k1 mathematics and major cryptographic operations.
    // However, if we want a comprehensive, general-purpose secp256k1 library, there are several useful additions worth implementing.
};

class GSMG_REGISTRY {

    static HASH = HASH.sha256;
    static KDF  = HASH.EVP_BytesToKey;
    static READ_COUNTER_CLOCKWISE = MATRIX.spiralRead;

};

module.exports = {
    MISC,
    HASH,
    ENCODING,
    BITCOIN,
    SECP256K1,
    CIPHER,
    PNG,
    GSMG_REGISTRY,

};






