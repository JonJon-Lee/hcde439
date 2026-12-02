// Joystick X pin
const int X_PIN = A0;
// Joystick Y pin
const int Y_PIN = A1;
// Green LED pin
const int GREEN_PIN = 9;
// Red LED pin
const int RED_PIN = 10;

void setup()
{
  // Start serial
  Serial.begin(9600);
  // LEDs are outputs
  pinMode(GREEN_PIN, OUTPUT);
  pinMode(RED_PIN, OUTPUT);
}

void loop()
{
  // Send X (0 to 1023, about 512 at center)
  Serial.print(analogRead(X_PIN));
  // Comma between the numbers
  Serial.print(",");
  // Send Y (0 to 1023, about 512 at center) and a newline
  Serial.println(analogRead(Y_PIN));

  // If the page sends the state, read it
  if (Serial.available() > 0)
  {
    // gets the state
    char State = Serial.read();
    // W = win: green on, red off
    if (State == 'W')
    {
      digitalWrite(GREEN_PIN, HIGH);
      digitalWrite(RED_PIN, LOW);
    }
    // L = lose: red on, green off
    if (State == 'L')
    {
      digitalWrite(GREEN_PIN, LOW);
      digitalWrite(RED_PIN, HIGH);
    }
    // C = clear: both off
    if (State == 'C')
    {
      digitalWrite(GREEN_PIN, LOW);
      digitalWrite(RED_PIN, LOW);
    }
  }
  // Wait 20 ms
  delay(20);
}
