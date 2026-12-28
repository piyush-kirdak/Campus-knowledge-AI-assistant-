
import re


def clean_text(text):

    # Step 1: Normalize Windows and Mac line endings
    text = text.replace("\r\n", "\n").replace("\r", "\n")

    # Step 2: Replace tabs with spaces
    text = text.replace("\t", " ")

    # Step 3: Remove extra spaces within each line
    lines = [re.sub(r" +", " ", line).strip() for line in text.split("\n")]

    # Step 4: Rejoin lines
    text = "\n".join(lines)

    # Step 5: Replace 3 or more newlines with 2
    text = re.sub(r"\n{3,}", "\n\n", text)

    # Step 6: Remove whitespace from beginning and end
    return text.strip()


if __name__ == "__main__":

    sample_text = """
    Greenfield Institute

    
    Attendance     Policy


    Minimum     Attendance
    """

    cleaned_text = clean_text(sample_text)

    print("BEFORE CLEANING:")
    print(repr(sample_text))

    print("\nAFTER CLEANING:")
    print(repr(cleaned_text))
