package dev.livepolls.pollapi.poll;

import jakarta.persistence.*;

@Entity
public class PollOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Poll poll;

    @Column(nullable = false, length = 100)
    private String text;

    @Column(nullable = false)
    private int votes;

    protected PollOption() {}

    PollOption(Poll poll, String text) {
        this.poll = poll;
        this.text = text;
    }

    public Long getId() { return id; }
    public String getText() { return text; }
    public int getVotes() { return votes; }
}
