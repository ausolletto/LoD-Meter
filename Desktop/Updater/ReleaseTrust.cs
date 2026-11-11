// Unconfigured developer/test builds fail closed. Release builds compile a generated
// replacement containing ONLY the publisher's RSA public key, never a private key.
namespace LoDMeter.Update { public static class ReleaseTrust {public const string PublicKey=""; public const int Protocol=1;} }
