package eus.arrue.bank;

import org.junit.Test;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertThrows;

public final class TransferAmountTest {
    @Test
    public void acceptsTheLimitsAndWholeCentAmounts() {
        assertEquals(1, TransferAmount.parseCents("1"));
        assertEquals(250, TransferAmount.parseCents("250"));
        assertEquals(100_000_000, TransferAmount.parseCents("100000000"));
    }

    @Test
    public void rejectsAmountsOutsideTheSupportedRange() {
        for (String amount : new String[]{"0", "-1", "100000001", "99999999999"}) {
            assertThrows(NumberFormatException.class, () -> TransferAmount.parseCents(amount));
        }
    }

    @Test
    public void rejectsBlankAndFractionalAmounts() {
        for (String amount : new String[]{"", " ", "1.50", "1,50"}) {
            assertThrows(NumberFormatException.class, () -> TransferAmount.parseCents(amount));
        }
    }
}
