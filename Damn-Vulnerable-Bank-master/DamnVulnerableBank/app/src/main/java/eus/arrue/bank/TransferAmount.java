package eus.arrue.bank;

final class TransferAmount {
    private static final int MAX_CENTS = 100_000_000;

    private TransferAmount() {
    }

    static int parseCents(String input) {
        if (!input.matches("[0-9]{1,9}")) {
            throw new NumberFormatException("Introduce el importe en céntimos enteros.");
        }
        int cents = Integer.parseInt(input);
        if (cents < 1 || cents > MAX_CENTS) {
            throw new NumberFormatException("Introduce un importe entre 1 y 100 000 000 céntimos.");
        }
        return cents;
    }
}
